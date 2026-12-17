// Each render has its own origin, single-use URL and new output directory.
// Only the selected module and the bundled timeline utility are exposed.
import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { parseArgs } from 'node:util'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { once } from 'node:events'

export function config(args) {
  const text = { type:'string' }
  const { values } = parseArgs({ args, options: {
    scene:text, width:text, height:text, fps:text, seconds:text, out:text, help:{type:'boolean'}
  }})
  if(values.help) return null
  const width=Number(values.width ?? 1280), height=Number(values.height ?? 720)
  const fps=Number(values.fps ?? 30), seconds=Number(values.seconds ?? 8)
  const frames=Math.round(fps*seconds)
  for(const n of [width,height]) {
    if(!Number.isInteger(n) || n%2 || n<16 || n>4096) throw Error('Use even dimensions, 16 to 4096')
  }
  if(!Number.isInteger(fps) || fps<1 || fps>120) throw Error('Use integer fps from 1 to 120')
  if(!Number.isSafeInteger(frames) || frames<1 || frames>100000 || Math.abs(frames-fps*seconds)>1e-6)
    throw Error('Duration × fps must give 1 to 100000 whole frames')
  return { width, height, fps, frames, seconds, out:resolve(values.out ?? 'out'), scene:values.scene }
}

export function encode(dest, fps) {
  const enc=spawn('ffmpeg', [
    '-hide_banner','-loglevel','error','-n','-f','image2pipe','-framerate',String(fps),
    '-vcodec','mjpeg','-i','pipe:0','-an',
    '-vf','scale=in_range=pc:in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v','libx264','-crf','16','-preset','fast','-colorspace','bt709',
    '-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',dest
  ],{stdio:['pipe','ignore','inherit']})
  return enc
}

function capture({width,height,fps,frames,seconds}, key) {
  return `<!doctype html><meta charset="utf-8"><title>WebGL Cinematic</title>
  <style>body{background:#081019;color:#eee;font:16px system-ui}canvas{display:block;max-width:95vw;max-height:84vh}</style>
  <canvas width="${width}" height="${height}"></canvas><p>Loading…</p>
  <script type="module">
    const status=document.querySelector('p'), canvas=document.querySelector('canvas')
    const fps=${fps}, frames=${frames}, duration=${seconds}
    try {
      const {createScene}=await import('./scene.mjs')
      const draw=await createScene(canvas)
      for(let frame=0;frame<frames;frame++){
        await draw({frame, time:frame/fps, fps, frames, duration})
        if(canvas.width!==${width}||canvas.height!==${height}) throw Error('Unexpected canvas size')
        const body=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',.98))
        if(!body) throw Error('Frame capture failed')
        const reply=await fetch('./frame/'+frame,{method:'POST',headers:{'X-Capture':'${key}'},body})
        if(!reply.ok) throw Error('Frame '+frame+' failed: '+await reply.text())
        status.textContent=(frame+1)+' / '+frames
      }
      status.textContent='MP4 ready. Check the output path in your terminal.'
    } catch(error){status.textContent=String(error);console.error(error)}
  </script>`
}

export async function serve(settings) {
  const { width, height, fps, frames, scene, out }=settings
  const module=readFileSync(scene || new URL('../assets/scene.mjs',import.meta.url))
  const rail=readFileSync(new URL('../assets/timeline.mjs',import.meta.url))
  mkdirSync(out,{recursive:true})
  const dir=mkdtempSync(join(out,'take-')), file=join(dir,'film.mp4')
  const path='/'+randomBytes(24).toString('hex')+'/', key=randomBytes(24).toString('hex')
  const proofs=new Set([0,Math.floor(frames/2),frames-1])
  let next=0, busy=false, encoder, origin, timer
  function stop(error) {
    clearTimeout(timer)
    if(error) {
      process.exitCode=1
      console.error(error.message)
      encoder?.kill()
    }
    server.close()
    setTimeout(()=>server.closeAllConnections(),1000).unref()
  }
  function refresh() {
    clearTimeout(timer)
    timer=setTimeout(()=>stop(Error('Capture timed out after 5 minutes of inactivity')),300000)
  }
  const server=createServer(async(req,res)=>{
    const reply=(code,body='',type='text/plain')=>{
      res.writeHead(code,{
        'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
        'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
        'Content-Security-Policy':"default-src 'none'; script-src 'self' 'unsafe-inline'; connect-src 'self'; style-src 'unsafe-inline'; img-src data: blob:; frame-ancestors 'none'"
      })
      res.end(body)
    }
    if('http://'+req.headers.host!==origin || !req.url.startsWith(path)) return reply(404)
    const name=req.url.slice(path.length)
    if(req.method==='GET') {
      if(name===''&&!next) return reply(200,capture(settings,key),'text/html')
      if(name==='scene.mjs') return reply(200,module,'text/javascript')
      if(name==='timeline.mjs') return reply(200,rail,'text/javascript')
      return reply(404)
    }
    if(req.method!=='POST'||req.headers.origin!==origin||req.headers['x-capture']!==key||
       req.headers['content-type']!=='image/jpeg') return reply(403)
    if(busy||next>=frames||name!=='frame/'+next) return reply(409)
    busy=true
    try {
      const chunks=[]
      let bytes=0
      for await(const chunk of req) {
        bytes+=chunk.length
        if(bytes>width*height*4+65536) return reply(413)
        chunks.push(chunk)
      }
      const data=Buffer.concat(chunks)
      if(bytes<4||data.readUInt16BE(0)!==65496||data.readUInt16BE(bytes-2)!==65497) return reply(400)
      refresh()
      if(proofs.has(next)) writeFileSync(join(dir,'frame-'+next+'.jpg'),data)
      if(!encoder) {
        encoder=encode(file,fps)
        encoder.once('error',stop)
        encoder.stdin.once('error',stop)
        encoder.once('close',code=>{
          if(code!==0||next!==frames) stop(Error('Incomplete FFmpeg export'))
        })
      }
      await new Promise((ok,fail)=>encoder.stdin.write(data,e=>e?fail(e):ok()))
      next++
      if(next===frames) {
        const closed=once(encoder,'close')
        encoder.stdin.end()
        const [code]=await closed
        if(code!==0) throw Error('FFmpeg exited with '+code)
        console.log('Saved',file)
        stop()
      } else if(next%fps===0) console.log(next,'/',frames)
      reply(200,'OK')
    } catch(error) {
      reply(500,error.message)
      stop(error)
    } finally { busy=false }
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  origin='http://127.0.0.1:'+server.address().port
  refresh()
  return { url:origin+path, server, file, stop }
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const settings=config(process.argv.slice(2))
    if(!settings) console.log('node render.mjs [--scene bundle.mjs] [--width 1280 --height 720 --fps 30 --seconds 8 --out out]')
    else {
      const { url }=await serve(settings)
      console.log('Open once in a WebGL 2 browser within five minutes:\n'+url)
    }
  } catch(error) {console.error(error.message); process.exitCode=1}
}

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, rmSync, mkdtempSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { config, serve } from '../skills/webgl-cinematic/scripts/render.mjs'
import { poseAt } from '../skills/webgl-cinematic/assets/timeline.mjs'

test('cuts, interpolation and end clamps',()=>{
  const shots=[[0,[0,1],[2,3]],[2,[8,9],[6,7]]]
  assert.deepEqual(poseAt(shots,4,-1),[0,1])
  assert.deepEqual(poseAt(shots,4,1),[1,2])
  assert.deepEqual(poseAt(shots,4,2),[8,9])
  assert.deepEqual(poseAt(shots,4,9),[6,7])
})
test('fixed step counts and encoding limits',()=>{
  assert.equal(config([]).frames,240)
  assert.equal(config(['--fps','60','--seconds','2.25']).frames,135)
  for(const args of [['--fps','0'],['--seconds','.055'],['--width','301'],['--height','NaN']])
    assert.throws(()=>config(args))
})
test('local capture accepts ordered JPEGs and finishes a silent timed MP4',async t=>{
  const out=mkdtempSync(join(tmpdir(),'cinematic-test-'))
  t.after(()=>rmSync(out,{recursive:true,force:true}))
  const {url,stop,file}=await serve({...config(['--fps','4','--seconds','1','--width','64','--height','48']),out})
  t.after(()=>stop())
  const origin=new URL(url).origin
  assert.equal((await fetch(origin)).status,404)
  assert.equal((await fetch(url+'LICENSE')).status,404)
  const page=await (await fetch(url)).text()
  assert.match(page,/fetch\('\.\/frame\/'\+frame/)
  const post=async(i,body,site=origin,base=url,type='image/jpeg')=>
    (await fetch(base+'frame/'+i,{method:'POST',body,headers:{Origin:site,'Content-Type':type}})).status
  const data=execFileSync('ffmpeg',['-loglevel','error','-f','lavfi','-i','testsrc=size=64x48',
    '-frames:v','1','-f','image2pipe','-c:v','mjpeg','-threads','1','pipe:1'])
  assert.equal(await post(0,data,origin,origin+'/'),404)
  assert.equal(await post(0,data,origin,origin+'/'+'0'.repeat(48)+'/'),404)
  assert.equal(await post(0,data,'https://example.org'),403)
  assert.equal(await post(0,data,origin,url,'text/plain'),403)
  assert.equal(await post(0,'invalid'),400)
  assert.equal(await post(1,data),409)
  for(let i=0;i<4;i++) assert.equal(await post(i,data),200)
  const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file]))
  assert.equal(streams.length,1)
  const s=streams[0]
  assert.deepEqual([s.codec_name,s.width,s.height,+s.nb_frames,s.r_frame_rate,+s.duration],
                   ['h264',64,48,4,'4/1',1])
  assert.deepEqual(readFileSync(join(dirname(file),'frame-2.jpg')),data)
})

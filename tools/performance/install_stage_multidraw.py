#!/usr/bin/env python3
"""Opt-in-supported exact WRC draw batching; no index range reordering, extra mesh buffers or geometry changes.
Usage: python render-perf-multidraw.py --bundle dist/rally.js [--out candidate.js]"""
from pathlib import Path
import argparse
ap=argparse.ArgumentParser();ap.add_argument('--bundle',type=Path,required=True);ap.add_argument('--out',type=Path);a=ap.parse_args();s=a.bundle.read_text()
if 'RALLY_STAGE_BATCH_SUBMIT_V75' in s: print('already installed');exit()
def one(a,b):
 global s
 if s.count(a)!=1: raise RuntimeError('source changed '+a[:100])
 s=s.replace(a,b)
one('const cover=e["course.json"]?.world?', '''// RALLY_STAGE_BATCH_SUBMIT_V75: visible indexed runs were already compacted. Send
// those same runs, in original order, as one driver command per opaque material.
// Browser extension is optional; the identical drawElements loop is the fallback.
const stageBatchV75=!worldMode&&!o?t.getExtension("WEBGL_multi_draw"):null;
let stageCountsV75,stageOffsetsV75,stageCountV75=0;
function stageCollectV75(first,count){stageCountsV75[stageCountV75]=count*1.5;stageOffsetsV75[stageCountV75++]=first*6;}
function stageSubmitV75(pages,planes,draw){
 if(!stageBatchV75){RallyStage.drawLandscape(pages,planes,draw);return;}
 if(!stageCountsV75||stageCountsV75.length<pages.length){
  stageCountsV75=new Int32Array(Math.max(pages.length,64));stageOffsetsV75=new Int32Array(stageCountsV75.length);
 }
 stageCountV75=0;RallyStage.drawLandscape(pages,planes,stageCollectV75);
 if(stageCountV75===1)t.drawElements(t.TRIANGLES,stageCountsV75[0],t.UNSIGNED_INT,stageOffsetsV75[0]);
 else if(stageCountV75>1)stageBatchV75.multiDrawElementsWEBGL(t.TRIANGLES,stageCountsV75,0,t.UNSIGNED_INT,stageOffsetsV75,0,stageCountV75);
}
const cover=e["course.json"]?.world?''')
one('if(E!==2){A(d);RallyStage.drawLandscape(road,drawPlane,draw);}\n A(u);RallyStage.drawLandscape(land,drawPlane,draw);','if(E!==2){A(d);stageSubmitV75(road,drawPlane,draw);}\n A(u);stageSubmitV75(land,drawPlane,draw);')
(a.out or a.bundle).write_text(s)

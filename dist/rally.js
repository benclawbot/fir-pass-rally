/*! The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
 */
(()=>{/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var ai=0,oi=1,li=2,ci=3,hi=4,ui=5,di=6,fi=7;var pi=300;var Jn=1e3,Ut=1001,$n=1002;var Ji=1006;var $i=1008;var Qi=1009;var ji=1023;var Ft=2300,on=2301,rn=2302,Qn=2400,jn=2401,ei=2402;var mi="",ye="srgb",ti="srgb-linear",ni="linear",an="srgb";var Nt=2e3,ii=2001;var Ot=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let s=0,a=i.length;s<a;s++)i[s].call(this,e);e.target=null}}},ae=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Wl=Math.PI/180,rr=180/Math.PI;function gi(){let r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ae[r&255]+ae[r>>8&255]+ae[r>>16&255]+ae[r>>24&255]+"-"+ae[e&255]+ae[e>>8&255]+"-"+ae[e>>16&15|64]+ae[e>>24&255]+"-"+ae[t&63|128]+ae[t>>8&255]+"-"+ae[t>>16&255]+ae[t>>24&255]+ae[n&255]+ae[n>>8&255]+ae[n>>16&255]+ae[n>>24&255]).toLowerCase()}function H(r,e,t){return Math.max(e,Math.min(t,r))}function ar(r,e){return(r%e+e)%e}function Wn(r,e,t){return(1-t)*r+t*e}var Te=class r{constructor(e=0,t=0){r.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*i+e.x,this.y=s*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},F=class r{constructor(e,t,n,i,s,a,o,l,c){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,l,c)}set(e,t,n,i,s,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=s,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],g=i[0],m=i[3],_=i[6],y=i[1],b=i[4],S=i[7],M=i[2],I=i[5],w=i[8];return s[0]=a*g+o*y+l*M,s[3]=a*m+o*b+l*I,s[6]=a*_+o*S+l*w,s[1]=c*g+h*y+u*M,s[4]=c*m+h*b+u*I,s[7]=c*_+h*S+u*w,s[2]=f*g+d*y+p*M,s[5]=f*m+d*b+p*I,s[8]=f*_+d*S+p*w,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*s*h+n*o*l+i*s*c-i*a*l}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,f=o*l-h*s,d=c*s-a*l,p=t*u+n*f+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/p;return e[0]=u*g,e[1]=(i*c-h*n)*g,e[2]=(o*n-i*a)*g,e[3]=f*g,e[4]=(h*t-i*l)*g,e[5]=(i*s-o*t)*g,e[6]=d*g,e[7]=(n*l-c*t)*g,e[8]=(a*t-n*s)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,a,o){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-i*c,i*l,-i*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Xn.makeScale(e,t)),this}rotate(e){return this.premultiply(Xn.makeRotation(-e)),this}translate(e,t){return this.premultiply(Xn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Xn=new F;function si(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}var ki=new F().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Vi=new F().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function or(){let r={enabled:!0,workingColorSpace:ti,spaces:{},convert:function(i,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===an&&(i.r=Ue(i.r),i.g=Ue(i.g),i.b=Ue(i.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===an&&(i.r=gt(i.r),i.g=gt(i.g),i.b=gt(i.b))),i},fromWorkingColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},toWorkingColorSpace:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===mi?ni:this.spaces[i].transfer},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,a){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[ti]:{primaries:e,whitePoint:n,transfer:ni,toXYZ:ki,fromXYZ:Vi,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:ye},outputColorSpaceConfig:{drawingBufferColorSpace:ye}},[ye]:{primaries:e,whitePoint:n,transfer:an,toXYZ:ki,fromXYZ:Vi,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:ye}}}),r}var ve=or();function Ue(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function gt(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var dt,ln=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{dt===void 0&&(dt=si("canvas")),dt.width=e.width,dt.height=e.height;let i=dt.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=dt}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=si("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let a=0;a<s.length;a++)s[a]=Ue(s[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ue(t[n]/255)*255):t[n]=Ue(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},lr=0,cn=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:lr++}),this.uuid=gi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?s.push(qn(i[a].image)):s.push(qn(i[a]))}else s=qn(i);n.url=s}return t||(e.images[this.uuid]=n),n}};function qn(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?ln.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var cr=0,_t=class r extends Ot{constructor(e=r.DEFAULT_IMAGE,t=r.DEFAULT_MAPPING,n=Ut,i=Ut,s=Ji,a=$i,o=ji,l=Qi,c=r.DEFAULT_ANISOTROPY,h=mi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:cr++}),this.uuid=gi(),this.name="",this.source=new cn(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Te(0,0),this.repeat=new Te(1,1),this.center=new Te(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new F,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==pi)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Jn:e.x=e.x-Math.floor(e.x);break;case Ut:e.x=e.x<0?0:1;break;case $n:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Jn:e.y=e.y-Math.floor(e.y);break;case Ut:e.y=e.y<0?0:1;break;case $n:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};_t.DEFAULT_IMAGE=null;_t.DEFAULT_MAPPING=pi;_t.DEFAULT_ANISOTROPY=1;var Me=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],f=s[a+0],d=s[a+1],p=s[a+2],g=s[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=f,e[t+1]=d,e[t+2]=p,e[t+3]=g;return}if(u!==g||l!==f||c!==d||h!==p){let m=1-o,_=l*f+c*d+h*p+u*g,y=_>=0?1:-1,b=1-_*_;if(b>Number.EPSILON){let M=Math.sqrt(b),I=Math.atan2(M,_*y);m=Math.sin(m*I)/M,o=Math.sin(o*I)/M}let S=o*y;if(l=l*m+f*S,c=c*m+d*S,h=h*m+p*S,u=u*m+g*S,m===1-o){let M=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=M,c*=M,h*=M,u*=M}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,s,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=s[a],f=s[a+1],d=s[a+2],p=s[a+3];return e[t]=o*p+h*u+l*d-c*f,e[t+1]=l*p+h*f+c*u-o*d,e[t+2]=c*p+h*d+o*f-l*u,e[t+3]=h*p-o*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(s/2),f=l(n/2),d=l(i/2),p=l(s/2);switch(a){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=n+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(s-c)*d,this._z=(a-i)*d}else if(n>o&&n>u){let d=2*Math.sqrt(1+n-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(s+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-n-u);this._w=(s-c)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-o);this._w=(a-i)/d,this._x=(s+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(H(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+i*c-s*l,this._y=i*h+a*l+s*o-n*c,this._z=s*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-s*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,s=this._z,a=this._w,o=a*e._w+n*e._x+i*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=i,this._z=s,this;let l=1-o*o;if(l<=Number.EPSILON){let d=1-t;return this._w=d*a+t*this._w,this._x=d*n+t*this._x,this._y=d*i+t*this._y,this._z=d*s+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,f=Math.sin(t*h)/c;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=s*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class r{constructor(e=0,t=0,n=0){r.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Hi.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Hi.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*i-o*n),h=2*(o*t-s*i),u=2*(s*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-s*u,this.z=i+l*u+s*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=i*l-s*o,this.y=s*a-n*l,this.z=n*o-i*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Yn.copy(this).projectOnVector(e),this.sub(Yn)}reflect(e){return this.sub(Yn.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Yn=new C,Hi=new Me;var O=class r{constructor(e,t,n,i,s,a,o,l,c,h,u,f,d,p,g,m){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,l,c,h,u,f,d,p,g,m)}set(e,t,n,i,s,a,o,l,c,h,u,f,d,p,g,m){let _=this.elements;return _[0]=e,_[4]=t,_[8]=n,_[12]=i,_[1]=s,_[5]=a,_[9]=o,_[13]=l,_[2]=c,_[6]=h,_[10]=u,_[14]=f,_[3]=d,_[7]=p,_[11]=g,_[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/ft.setFromMatrixColumn(e,0).length(),s=1/ft.setFromMatrixColumn(e,1).length(),a=1/ft.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){let f=a*h,d=a*u,p=o*h,g=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+p*c,t[5]=f-g*c,t[9]=-o*l,t[2]=g-f*c,t[6]=p+d*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,p=c*h,g=c*u;t[0]=f+g*o,t[4]=p*o-d,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=d*o-p,t[6]=g+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,p=c*h,g=c*u;t[0]=f-g*o,t[4]=-a*u,t[8]=p+d*o,t[1]=d+p*o,t[5]=a*h,t[9]=g-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*h,d=a*u,p=o*h,g=o*u;t[0]=l*h,t[4]=p*c-d,t[8]=f*c+g,t[1]=l*u,t[5]=g*c+f,t[9]=d*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,d=a*c,p=o*l,g=o*c;t[0]=l*h,t[4]=g-f*u,t[8]=p*u+d,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=d*u+p,t[10]=f-g*u}else if(e.order==="XZY"){let f=a*l,d=a*c,p=o*l,g=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+g,t[5]=a*h,t[9]=d*u-p,t[2]=p*u-d,t[6]=o*h,t[10]=g*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(hr,e,ur)}lookAt(e,t,n){let i=this.elements;return pe.subVectors(e,t),pe.lengthSq()===0&&(pe.z=1),pe.normalize(),Xe.crossVectors(n,pe),Xe.lengthSq()===0&&(Math.abs(n.z)===1?pe.x+=1e-4:pe.z+=1e-4,pe.normalize(),Xe.crossVectors(n,pe)),Xe.normalize(),en.crossVectors(pe,Xe),i[0]=Xe.x,i[4]=en.x,i[8]=pe.x,i[1]=Xe.y,i[5]=en.y,i[9]=pe.y,i[2]=Xe.z,i[6]=en.z,i[10]=pe.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],g=n[6],m=n[10],_=n[14],y=n[3],b=n[7],S=n[11],M=n[15],I=i[0],w=i[4],D=i[8],U=i[12],J=i[1],X=i[5],q=i[9],$=i[13],k=i[2],ce=i[6],he=i[10],be=i[14],Ie=i[3],Ve=i[7],we=i[11],He=i[15];return s[0]=a*I+o*J+l*k+c*Ie,s[4]=a*w+o*X+l*ce+c*Ve,s[8]=a*D+o*q+l*he+c*we,s[12]=a*U+o*$+l*be+c*He,s[1]=h*I+u*J+f*k+d*Ie,s[5]=h*w+u*X+f*ce+d*Ve,s[9]=h*D+u*q+f*he+d*we,s[13]=h*U+u*$+f*be+d*He,s[2]=p*I+g*J+m*k+_*Ie,s[6]=p*w+g*X+m*ce+_*Ve,s[10]=p*D+g*q+m*he+_*we,s[14]=p*U+g*$+m*be+_*He,s[3]=y*I+b*J+S*k+M*Ie,s[7]=y*w+b*X+S*ce+M*Ve,s[11]=y*D+b*q+S*he+M*we,s[15]=y*U+b*$+S*be+M*He,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],p=e[3],g=e[7],m=e[11],_=e[15];return p*(+s*l*u-i*c*u-s*o*f+n*c*f+i*o*d-n*l*d)+g*(+t*l*d-t*c*f+s*a*f-i*a*d+i*c*h-s*l*h)+m*(+t*c*u-t*o*d-s*a*u+n*a*d+s*o*h-n*c*h)+_*(-i*o*h-t*l*u+t*o*f+i*a*u-n*a*f+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],p=e[12],g=e[13],m=e[14],_=e[15],y=u*m*c-g*f*c+g*l*d-o*m*d-u*l*_+o*f*_,b=p*f*c-h*m*c-p*l*d+a*m*d+h*l*_-a*f*_,S=h*g*c-p*u*c+p*o*d-a*g*d-h*o*_+a*u*_,M=p*u*l-h*g*l-p*o*f+a*g*f+h*o*m-a*u*m,I=t*y+n*b+i*S+s*M;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let w=1/I;return e[0]=y*w,e[1]=(g*f*s-u*m*s-g*i*d+n*m*d+u*i*_-n*f*_)*w,e[2]=(o*m*s-g*l*s+g*i*c-n*m*c-o*i*_+n*l*_)*w,e[3]=(u*l*s-o*f*s-u*i*c+n*f*c+o*i*d-n*l*d)*w,e[4]=b*w,e[5]=(h*m*s-p*f*s+p*i*d-t*m*d-h*i*_+t*f*_)*w,e[6]=(p*l*s-a*m*s-p*i*c+t*m*c+a*i*_-t*l*_)*w,e[7]=(a*f*s-h*l*s+h*i*c-t*f*c-a*i*d+t*l*d)*w,e[8]=S*w,e[9]=(p*u*s-h*g*s-p*n*d+t*g*d+h*n*_-t*u*_)*w,e[10]=(a*g*s-p*o*s+p*n*c-t*g*c-a*n*_+t*o*_)*w,e[11]=(h*o*s-a*u*s-h*n*c+t*u*c+a*n*d-t*o*d)*w,e[12]=M*w,e[13]=(h*g*i-p*u*i+p*n*f-t*g*f-h*n*m+t*u*m)*w,e[14]=(p*o*i-a*g*i-p*n*l+t*g*l+a*n*m-t*o*m)*w,e[15]=(a*u*i-h*o*i+h*n*l-t*u*l-a*n*f+t*o*f)*w,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,a=e.x,o=e.y,l=e.z,c=s*a,h=s*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,s*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,a){return this.set(1,n,s,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,h=a+a,u=o+o,f=s*c,d=s*h,p=s*u,g=a*h,m=a*u,_=o*u,y=l*c,b=l*h,S=l*u,M=n.x,I=n.y,w=n.z;return i[0]=(1-(g+_))*M,i[1]=(d+S)*M,i[2]=(p-b)*M,i[3]=0,i[4]=(d-S)*I,i[5]=(1-(f+_))*I,i[6]=(m+y)*I,i[7]=0,i[8]=(p+b)*w,i[9]=(m-y)*w,i[10]=(1-(f+g))*w,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,s=ft.set(i[0],i[1],i[2]).length(),a=ft.set(i[4],i[5],i[6]).length(),o=ft.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],Ee.copy(this);let c=1/s,h=1/a,u=1/o;return Ee.elements[0]*=c,Ee.elements[1]*=c,Ee.elements[2]*=c,Ee.elements[4]*=h,Ee.elements[5]*=h,Ee.elements[6]*=h,Ee.elements[8]*=u,Ee.elements[9]*=u,Ee.elements[10]*=u,t.setFromRotationMatrix(Ee),n.x=s,n.y=a,n.z=o,this}makePerspective(e,t,n,i,s,a,o=Nt){let l=this.elements,c=2*s/(t-e),h=2*s/(n-i),u=(t+e)/(t-e),f=(n+i)/(n-i),d,p;if(o===Nt)d=-(a+s)/(a-s),p=-2*a*s/(a-s);else if(o===ii)d=-a/(a-s),p=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=p,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,s,a,o=Nt){let l=this.elements,c=1/(t-e),h=1/(n-i),u=1/(a-s),f=(t+e)*c,d=(n+i)*h,p,g;if(o===Nt)p=(a+s)*u,g=-2*u;else if(o===ii)p=s*u,g=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=g,l[14]=-p,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ft=new C,Ee=new O,hr=new C(0,0,0),ur=new C(1,1,1),Xe=new C,en=new C,pe=new C,Gi=new O,Wi=new Me,Bt=class r{constructor(e=0,t=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(t){case"XYZ":this._y=Math.asin(H(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-H(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(H(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-H(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(H(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-H(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Gi.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Gi,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Wi.setFromEuler(this),this.setFromQuaternion(Wi,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Bt.DEFAULT_ORDER="XYZ";var hn=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},dr=0,Xi=new C,pt=new Me,De=new O,tn=new C,Dt=new C,fr=new C,pr=new Me,qi=new C(1,0,0),Yi=new C(0,1,0),Zi=new C(0,0,1),Ki={type:"added"},mr={type:"removed"},mt={type:"childadded",child:null},Zn={type:"childremoved",child:null},xt=class r extends Ot{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:dr++}),this.uuid=gi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let e=new C,t=new Bt,n=new Me,i=new C(1,1,1);function s(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new O},normalMatrix:{value:new F}}),this.matrix=new O,this.matrixWorld=new O,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new hn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return pt.setFromAxisAngle(e,t),this.quaternion.multiply(pt),this}rotateOnWorldAxis(e,t){return pt.setFromAxisAngle(e,t),this.quaternion.premultiply(pt),this}rotateX(e){return this.rotateOnAxis(qi,e)}rotateY(e){return this.rotateOnAxis(Yi,e)}rotateZ(e){return this.rotateOnAxis(Zi,e)}translateOnAxis(e,t){return Xi.copy(e).applyQuaternion(this.quaternion),this.position.add(Xi.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(qi,e)}translateY(e){return this.translateOnAxis(Yi,e)}translateZ(e){return this.translateOnAxis(Zi,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(De.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?tn.copy(e):tn.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Dt.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?De.lookAt(Dt,tn,this.up):De.lookAt(tn,Dt,this.up),this.quaternion.setFromRotationMatrix(De),i&&(De.extractRotation(i.matrixWorld),pt.setFromRotationMatrix(De),this.quaternion.premultiply(pt.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ki),mt.child=e,this.dispatchEvent(mt),mt.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(mr),Zn.child=e,this.dispatchEvent(Zn),Zn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),De.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),De.multiply(e.parent.matrixWorld)),e.applyMatrix4(De),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ki),mt.child=e,this.dispatchEvent(mt),mt.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Dt,e,fr),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Dt,pr,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(e.shapes,u)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(s(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),d=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};xt.DEFAULT_UP=new C(0,1,0);xt.DEFAULT_MATRIX_AUTO_UPDATE=!0;xt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var es={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},qe={h:0,s:0,l:0},nn={h:0,s:0,l:0};function Kn(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+(e-r)*6*t:t<1/2?e:t<2/3?r+(e-r)*6*(2/3-t):r}var te=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ye){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ve.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=ve.workingColorSpace){return this.r=e,this.g=t,this.b=n,ve.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=ve.workingColorSpace){if(e=ar(e,1),t=H(t,0,1),n=H(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=Kn(a,s,e+1/3),this.g=Kn(a,s,e),this.b=Kn(a,s,e-1/3)}return ve.toWorkingColorSpace(this,i),this}setStyle(e,t=ye){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ye){let n=es[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ue(e.r),this.g=Ue(e.g),this.b=Ue(e.b),this}copyLinearToSRGB(e){return this.r=gt(e.r),this.g=gt(e.g),this.b=gt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ye){return ve.fromWorkingColorSpace(oe.copy(this),e),Math.round(H(oe.r*255,0,255))*65536+Math.round(H(oe.g*255,0,255))*256+Math.round(H(oe.b*255,0,255))}getHexString(e=ye){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ve.workingColorSpace){ve.fromWorkingColorSpace(oe.copy(this),t);let n=oe.r,i=oe.g,s=oe.b,a=Math.max(n,i,s),o=Math.min(n,i,s),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-s)/u+(i<s?6:0);break;case i:l=(s-n)/u+2;break;case s:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=ve.workingColorSpace){return ve.fromWorkingColorSpace(oe.copy(this),t),e.r=oe.r,e.g=oe.g,e.b=oe.b,e}getStyle(e=ye){ve.fromWorkingColorSpace(oe.copy(this),e);let t=oe.r,n=oe.g,i=oe.b;return e!==ye?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(qe),this.setHSL(qe.h+e,qe.s+t,qe.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(qe),e.getHSL(nn);let n=Wn(qe.h,nn.h,t),i=Wn(qe.s,nn.s,t),s=Wn(qe.l,nn.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},oe=new te;te.NAMES=es;function ts(r){let e={};for(let t in r){e[t]={};for(let n in r[t]){let i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function ue(r){let e={};for(let t=0;t<r.length;t++){let n=ts(r[t]);for(let i in n)e[i]=n[i]}return e}function sn(r,e){return!r||r.constructor===e?r:typeof e.BYTES_PER_ELEMENT=="number"?new e(r):Array.prototype.slice.call(r)}function gr(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}var et=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];e:{t:{let a;n:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=t[++n],e<i)break t}a=t.length;break n}if(!(e>=s)){let o=t[1];e<o&&(n=2,s=o);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=s,s=t[--n-1],e>=s)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let a=0;a!==i;++a)t[a]=n[s+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},un=class extends et{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Qn,endingEnd:Qn}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,a=e+1,o=i[s],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case jn:s=e,o=2*t-n;break;case ei:s=i.length-2,o=t+i[s]-i[s+1];break;default:s=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case jn:a=e,l=2*n-t;break;case ei:a=1,l=n+i[1]-i[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-t)/(i-t),g=p*p,m=g*p,_=-f*m+2*f*g-f*p,y=(1+f)*m+(-1.5-2*f)*g+(-.5+f)*p+1,b=(-1-d)*m+(1.5+d)*g+.5*p,S=d*m-d*g;for(let M=0;M!==o;++M)s[M]=_*a[h+M]+y*a[c+M]+b*a[l+M]+S*a[u+M];return s}},dn=class extends et{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(i-t),u=1-h;for(let f=0;f!==o;++f)s[f]=a[c+f]*u+a[l+f]*h;return s}},fn=class extends et{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},me=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=sn(t,this.TimeBufferType),this.values=sn(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:sn(e.times,Array),values:sn(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new fn(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new dn(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new un(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ft:t=this.InterpolantFactoryMethodDiscrete;break;case on:t=this.InterpolantFactoryMethodLinear;break;case rn:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ft;case this.InterpolantFactoryMethodLinear:return on;case this.InterpolantFactoryMethodSmooth:return rn}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,s=0,a=i-1;for(;s!==i&&n[s]<e;)++s;for(;a!==-1&&n[a]>t;)--a;if(++a,s!==0||a!==i){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=n.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==s;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(i!==void 0&&gr(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===rn,s=e.length-1,a=1;for(let o=1;o<s;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(i)l=!0;else{let u=o*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let g=t[u+p];if(g!==t[f+p]||g!==t[d+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*n,f=a*n;for(let d=0;d!==n;++d)t[f+d]=t[u+d]}++a}}if(s>0){e[a]=e[s];for(let o=s*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};me.prototype.ValueTypeName="";me.prototype.TimeBufferType=Float32Array;me.prototype.ValueBufferType=Float32Array;me.prototype.DefaultInterpolation=on;var Ye=class extends me{constructor(e,t,n){super(e,t,n)}};Ye.prototype.ValueTypeName="bool";Ye.prototype.ValueBufferType=Array;Ye.prototype.DefaultInterpolation=Ft;Ye.prototype.InterpolantFactoryMethodLinear=void 0;Ye.prototype.InterpolantFactoryMethodSmooth=void 0;var pn=class extends me{constructor(e,t,n,i){super(e,t,n,i)}};pn.prototype.ValueTypeName="color";var mn=class extends me{constructor(e,t,n,i){super(e,t,n,i)}};mn.prototype.ValueTypeName="number";var gn=class extends et{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(i-t),c=e*o;for(let h=c+o;c!==h;c+=4)Me.slerpFlat(s,0,a,c-o,a,c,l);return s}},zt=class extends me{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new gn(this.times,this.values,this.getValueSize(),e)}};zt.prototype.ValueTypeName="quaternion";zt.prototype.InterpolantFactoryMethodSmooth=void 0;var Ze=class extends me{constructor(e,t,n){super(e,t,n)}};Ze.prototype.ValueTypeName="string";Ze.prototype.ValueBufferType=Array;Ze.prototype.DefaultInterpolation=Ft;Ze.prototype.InterpolantFactoryMethodLinear=void 0;Ze.prototype.InterpolantFactoryMethodSmooth=void 0;var _n=class extends me{constructor(e,t,n,i){super(e,t,n,i)}};_n.prototype.ValueTypeName="vector";var xn=class{constructor(e,t,n){let i=this,s=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){o++,s===!1&&i.onStart!==void 0&&i.onStart(h,a,o),s=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null}}},ns=new xn,vn=class{constructor(e){this.manager=e!==void 0?e:ns,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};vn.DEFAULT_MATERIAL_NAME="__DEFAULT";var _i="\\[\\]\\.:\\/",_r=new RegExp("["+_i+"]","g"),xi="[^"+_i+"]",xr="[^"+_i.replace("\\.","")+"]",vr=/((?:WC+[\/:])*)/.source.replace("WC",xi),yr=/(WCOD+)?/.source.replace("WCOD",xr),Mr=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",xi),Sr=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",xi),br=new RegExp("^"+vr+yr+Mr+Sr+"$"),wr=["material","materials","bones","map"],ri=class{constructor(e,t,n){let i=n||G.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},G=class r{constructor(e,t,n){this.path=t,this.parsedPath=n||r.parseTrackName(t),this.node=r.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new r.Composite(e,t,n):new r(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(_r,"")}static parseTrackName(e){let t=br.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);wr.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(e||(e=r.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[i];if(a===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};G.Composite=ri;G.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};G.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};G.prototype.GetterByBindingType=[G.prototype._getValue_direct,G.prototype._getValue_array,G.prototype._getValue_arrayElement,G.prototype._getValue_toArray];G.prototype.SetterByBindingTypeAndVersioning=[[G.prototype._setValue_direct,G.prototype._setValue_direct_setNeedsUpdate,G.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[G.prototype._setValue_array,G.prototype._setValue_array_setNeedsUpdate,G.prototype._setValue_array_setMatrixWorldNeedsUpdate],[G.prototype._setValue_arrayElement,G.prototype._setValue_arrayElement_setNeedsUpdate,G.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[G.prototype._setValue_fromArray,G.prototype._setValue_fromArray_setNeedsUpdate,G.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Xl=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"175"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="175");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var Er=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Tr=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ar=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Rr=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Cr=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ir=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Pr=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Lr=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Dr=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Ur=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Nr=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Fr=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Or=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Br=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,zr=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,kr=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Vr=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Hr=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Gr=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Wr=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Xr=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,qr=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Yr=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Zr=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Kr=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Jr=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,$r=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Qr=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,jr=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ea=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ta="gl_FragColor = linearToOutputTexel( gl_FragColor );",na=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ia=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,sa=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ra=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,aa=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,oa=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,la=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ca=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ha=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ua=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,da=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,fa=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,pa=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ma=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ga=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,_a=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,xa=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,va=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ya=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ma=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Sa=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,ba=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,wa=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Ea=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ta=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Aa=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ra=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ca=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ia=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Pa=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,La=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Da=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Ua=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Na=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Fa=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Oa=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ba=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,za=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ka=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Va=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ha=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Ga=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Wa=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xa=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qa=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ya=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Za=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ka=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ja=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,$a=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Qa=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ja=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,eo=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,to=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,no=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,io=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,so=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ro=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ao=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,oo=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,lo=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,co=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,ho=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,uo=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,fo=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,po=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,mo=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,go=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,_o=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,xo=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,vo=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,yo=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Mo=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,So=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,bo=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,wo=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Eo=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,To=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ao=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ro=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Co=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Io=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Po=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Lo=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Do=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Uo=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,No=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fo=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Oo=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Bo=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,zo=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ko=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vo=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ho=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Go=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Wo=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xo=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,qo=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Yo=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zo=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ko=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Jo=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$o=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qo=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jo=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,el=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,tl=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,nl=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,il=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sl=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,B={alphahash_fragment:Er,alphahash_pars_fragment:Tr,alphamap_fragment:Ar,alphamap_pars_fragment:Rr,alphatest_fragment:Cr,alphatest_pars_fragment:Ir,aomap_fragment:Pr,aomap_pars_fragment:Lr,batching_pars_vertex:Dr,batching_vertex:Ur,begin_vertex:Nr,beginnormal_vertex:Fr,bsdfs:Or,iridescence_fragment:Br,bumpmap_pars_fragment:zr,clipping_planes_fragment:kr,clipping_planes_pars_fragment:Vr,clipping_planes_pars_vertex:Hr,clipping_planes_vertex:Gr,color_fragment:Wr,color_pars_fragment:Xr,color_pars_vertex:qr,color_vertex:Yr,common:Zr,cube_uv_reflection_fragment:Kr,defaultnormal_vertex:Jr,displacementmap_pars_vertex:$r,displacementmap_vertex:Qr,emissivemap_fragment:jr,emissivemap_pars_fragment:ea,colorspace_fragment:ta,colorspace_pars_fragment:na,envmap_fragment:ia,envmap_common_pars_fragment:sa,envmap_pars_fragment:ra,envmap_pars_vertex:aa,envmap_physical_pars_fragment:_a,envmap_vertex:oa,fog_vertex:la,fog_pars_vertex:ca,fog_fragment:ha,fog_pars_fragment:ua,gradientmap_pars_fragment:da,lightmap_pars_fragment:fa,lights_lambert_fragment:pa,lights_lambert_pars_fragment:ma,lights_pars_begin:ga,lights_toon_fragment:xa,lights_toon_pars_fragment:va,lights_phong_fragment:ya,lights_phong_pars_fragment:Ma,lights_physical_fragment:Sa,lights_physical_pars_fragment:ba,lights_fragment_begin:wa,lights_fragment_maps:Ea,lights_fragment_end:Ta,logdepthbuf_fragment:Aa,logdepthbuf_pars_fragment:Ra,logdepthbuf_pars_vertex:Ca,logdepthbuf_vertex:Ia,map_fragment:Pa,map_pars_fragment:La,map_particle_fragment:Da,map_particle_pars_fragment:Ua,metalnessmap_fragment:Na,metalnessmap_pars_fragment:Fa,morphinstance_vertex:Oa,morphcolor_vertex:Ba,morphnormal_vertex:za,morphtarget_pars_vertex:ka,morphtarget_vertex:Va,normal_fragment_begin:Ha,normal_fragment_maps:Ga,normal_pars_fragment:Wa,normal_pars_vertex:Xa,normal_vertex:qa,normalmap_pars_fragment:Ya,clearcoat_normal_fragment_begin:Za,clearcoat_normal_fragment_maps:Ka,clearcoat_pars_fragment:Ja,iridescence_pars_fragment:$a,opaque_fragment:Qa,packing:ja,premultiplied_alpha_fragment:eo,project_vertex:to,dithering_fragment:no,dithering_pars_fragment:io,roughnessmap_fragment:so,roughnessmap_pars_fragment:ro,shadowmap_pars_fragment:ao,shadowmap_pars_vertex:oo,shadowmap_vertex:lo,shadowmask_pars_fragment:co,skinbase_vertex:ho,skinning_pars_vertex:uo,skinning_vertex:fo,skinnormal_vertex:po,specularmap_fragment:mo,specularmap_pars_fragment:go,tonemapping_fragment:_o,tonemapping_pars_fragment:xo,transmission_fragment:vo,transmission_pars_fragment:yo,uv_pars_fragment:Mo,uv_pars_vertex:So,uv_vertex:bo,worldpos_vertex:wo,background_vert:Eo,background_frag:To,backgroundCube_vert:Ao,backgroundCube_frag:Ro,cube_vert:Co,cube_frag:Io,depth_vert:Po,depth_frag:Lo,distanceRGBA_vert:Do,distanceRGBA_frag:Uo,equirect_vert:No,equirect_frag:Fo,linedashed_vert:Oo,linedashed_frag:Bo,meshbasic_vert:zo,meshbasic_frag:ko,meshlambert_vert:Vo,meshlambert_frag:Ho,meshmatcap_vert:Go,meshmatcap_frag:Wo,meshnormal_vert:Xo,meshnormal_frag:qo,meshphong_vert:Yo,meshphong_frag:Zo,meshphysical_vert:Ko,meshphysical_frag:Jo,meshtoon_vert:$o,meshtoon_frag:Qo,points_vert:jo,points_frag:el,shadow_vert:tl,shadow_frag:nl,sprite_vert:il,sprite_frag:sl},v={common:{diffuse:{value:new te(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new F},alphaMap:{value:null},alphaMapTransform:{value:new F},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new F}},envmap:{envMap:{value:null},envMapRotation:{value:new F},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new F}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new F}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new F},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new F},normalScale:{value:new Te(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new F},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new F}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new F}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new F}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new te(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new te(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new F},alphaTest:{value:0},uvTransform:{value:new F}},sprite:{diffuse:{value:new te(16777215)},opacity:{value:1},center:{value:new Te(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new F},alphaMap:{value:null},alphaMapTransform:{value:new F},alphaTest:{value:0}}},is={basic:{uniforms:ue([v.common,v.specularmap,v.envmap,v.aomap,v.lightmap,v.fog]),vertexShader:B.meshbasic_vert,fragmentShader:B.meshbasic_frag},lambert:{uniforms:ue([v.common,v.specularmap,v.envmap,v.aomap,v.lightmap,v.emissivemap,v.bumpmap,v.normalmap,v.displacementmap,v.fog,v.lights,{emissive:{value:new te(0)}}]),vertexShader:B.meshlambert_vert,fragmentShader:B.meshlambert_frag},phong:{uniforms:ue([v.common,v.specularmap,v.envmap,v.aomap,v.lightmap,v.emissivemap,v.bumpmap,v.normalmap,v.displacementmap,v.fog,v.lights,{emissive:{value:new te(0)},specular:{value:new te(1118481)},shininess:{value:30}}]),vertexShader:B.meshphong_vert,fragmentShader:B.meshphong_frag},standard:{uniforms:ue([v.common,v.envmap,v.aomap,v.lightmap,v.emissivemap,v.bumpmap,v.normalmap,v.displacementmap,v.roughnessmap,v.metalnessmap,v.fog,v.lights,{emissive:{value:new te(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:B.meshphysical_vert,fragmentShader:B.meshphysical_frag},toon:{uniforms:ue([v.common,v.aomap,v.lightmap,v.emissivemap,v.bumpmap,v.normalmap,v.displacementmap,v.gradientmap,v.fog,v.lights,{emissive:{value:new te(0)}}]),vertexShader:B.meshtoon_vert,fragmentShader:B.meshtoon_frag},matcap:{uniforms:ue([v.common,v.bumpmap,v.normalmap,v.displacementmap,v.fog,{matcap:{value:null}}]),vertexShader:B.meshmatcap_vert,fragmentShader:B.meshmatcap_frag},points:{uniforms:ue([v.points,v.fog]),vertexShader:B.points_vert,fragmentShader:B.points_frag},dashed:{uniforms:ue([v.common,v.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:B.linedashed_vert,fragmentShader:B.linedashed_frag},depth:{uniforms:ue([v.common,v.displacementmap]),vertexShader:B.depth_vert,fragmentShader:B.depth_frag},normal:{uniforms:ue([v.common,v.bumpmap,v.normalmap,v.displacementmap,{opacity:{value:1}}]),vertexShader:B.meshnormal_vert,fragmentShader:B.meshnormal_frag},sprite:{uniforms:ue([v.sprite,v.fog]),vertexShader:B.sprite_vert,fragmentShader:B.sprite_frag},background:{uniforms:{uvTransform:{value:new F},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:B.background_vert,fragmentShader:B.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new F}},vertexShader:B.backgroundCube_vert,fragmentShader:B.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:B.cube_vert,fragmentShader:B.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:B.equirect_vert,fragmentShader:B.equirect_frag},distanceRGBA:{uniforms:ue([v.common,v.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:B.distanceRGBA_vert,fragmentShader:B.distanceRGBA_frag},shadow:{uniforms:ue([v.lights,v.fog,{color:{value:new te(0)},opacity:{value:1}}]),vertexShader:B.shadow_vert,fragmentShader:B.shadow_frag}};is.physical={uniforms:ue([is.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new F},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new F},clearcoatNormalScale:{value:new Te(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new F},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new F},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new F},sheen:{value:0},sheenColor:{value:new te(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new F},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new F},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new F},transmissionSamplerSize:{value:new Te},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new F},attenuationDistance:{value:0},attenuationColor:{value:new te(0)},specularColor:{value:new te(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new F},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new F},anisotropyVector:{value:new Te},anisotropyMap:{value:null},anisotropyMapTransform:{value:new F}}]),vertexShader:B.meshphysical_vert,fragmentShader:B.meshphysical_frag};var tt=(1+Math.sqrt(5))/2,vt=1/tt,Lp=[new C(-tt,vt,0),new C(tt,vt,0),new C(-vt,0,tt),new C(vt,0,tt),new C(0,tt,-vt),new C(0,tt,vt),new C(-1,1,-1),new C(1,1,-1),new C(-1,1,1),new C(1,1,1)];var Dp=new Float32Array(16),Up=new Float32Array(9),Np=new Float32Array(4);var Fp={[ai]:oi,[li]:di,[hi]:fi,[ci]:ui,[oi]:ai,[di]:li,[fi]:hi,[ui]:ci};var{sin:Ae,cos:Ne,atan2:zp,hypot:ss,abs:_e,exp:yt,min:kt,max:ge,sign:vi}=Math,Y=(r,e,t)=>ge(e,kt(r,t)),ne=(r,e,t)=>r+(e-r)*t,rl=[0,40,54,70,92,125,192],rallyDemoRatios=[0,54,76,99,124,153,189],rallyRawRPM=(r,e)=>_e(r)*3.6/(e<0?36:rl[e])*8200,Mt=(r,e)=>Y(rallyRawRPM(r,e),1150,8900),rallyDemoRPM=(r,e)=>Y(_e(r)*3.6/(e<0?36:rallyDemoRatios[e])*8200,1150,8600);/* TOUR_MODULE */
/* Fir Pass: world tour. Only the selected original course pack is requested.
   This source is embedded in the content-addressed game script by install_stage_tour.py. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WorldGeography=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const W=32000,D=18000,B={minX:-16000,maxX:16000,minZ:-9000,maxZ:9000}, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}, step=(a,b,x)=>smooth((x-a)/(b-a));
const regions=[
 ['glacier','Glacier Crown',.17,.10,'snow'],['white-ridge','White Ridge',.65,.12,'snow'],['pinehaven','Pinehaven',.17,.34,'forest'],['lake-district','Lake District',.65,.36,'forest'],['highland','Highland Pass',.43,.25,'alpine'],['greenvale','Greenvale',.38,.51,'meadow'],['copper-creek','Copper Creek',.77,.53,'meadow'],['juniper','Juniper Hills',.11,.66,'desert'],['saffron','Saffron Dunes',.39,.86,'desert'],['redstone','Redstone Canyon',.72,.80,'canyon'],['mesa','Sunset Mesa',.91,.72,'canyon']
].map(([id,name,u,v,biome])=>({id,name,x:(u-.5)*W,z:(v-.5)*D,biome}));
const settlementData=[['Northwatch',.104,.236,'alpine'],['Pinehaven',.22,.385,'forest'],['Lakehaven',.625,.386,'forest'],['Greenvale',.375,.458,'meadow'],['Copper Creek',.741,.55,'meadow'],['Juniper',.19,.638,'desert'],['Redstone',.82,.68,'canyon'],['Sunset Mesa',.943,.606,'canyon'],['White Ridge',.735,.175,'snow'],['Saffron Wells',.447,.733,'desert'],['Meadowcross',.91,.371,'meadow']];
const lakeData=[['Glacier Tarn',.071,.132,390,370,-.2],['Frostmere',.155,.151,640,460,.25],['Crown Lake',.628,.196,680,700,-.2],['Longwater',.66325,.36,825,280,-.48],['Pine Lake',.156625,.4297777778,420,730,.38],['Greenvale Lake',.348625,.542333333,820,258,-.29],['Copper Lake',.696625,.489,360,430,0],['Mirror Lake',.446875,.4714444444,495,300,.3],['Juniper Reservoir',.12,.581,460,310,-.4],['Silverwater',.4775,.168,350,250,0],['Saffron Oasis',.487,.906,450,340,.3],['Mesa Spring',.882,.794,330,190,0]];
const SURFACES={tarmac:{grip:1.02},gravel:{grip:.77},snow:{grip:.47},sand:{grip:.58},dirt:{grip:.69},grass:{grip:.65},ice:{grip:.27},water:{grip:.31}};
function hash(x,z,s){let h=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^Math.imul(s|0,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295}
function noise(x,z,size,s){let a=x/size,b=z/size,i=Math.floor(a),j=Math.floor(b),u=smooth(a-i),v=smooth(b-j);return lerp(lerp(hash(i,j,s),hash(i+1,j,s),u),lerp(hash(i,j+1,s),hash(i+1,j+1,s),u),v)}
const roadData={"nodes":[[798.0,304.0],[814.0,253.0],[109.3,350.3],[591.0,420.0],[471.0,260.0],[565.0,432.0],[348.0,351.0],[949.0,417.0],[879.0,267.0],[622.0,362.0],[336.0,511.0],[1082.0,424.0],[1253.0,415.0],[998.0,427.0],[451.0,507.0],[380.0,479.0],[801.0,314.0],[1138.0,236.0],[376.0,471.0],[671.0,333.0],[476.0,339.0],[134.0,346.0],[708.0,374.0],[1232.0,381.0],[316.0,256.0],[711.0,332.0],[126.0,349.0],[385.0,433.0],[675.0,448.0],[1110.0,359.0],[1040.0,372.0],[1211.0,374.0],[960.0,249.0],[541.0,342.0],[421.0,530.0],[210.0,453.0],[678.0,318.0],[394.7,435.3],[809.0,311.0],[426.0,154.0],[1078.0,542.0],[1133.0,381.0],[209.0,480.0],[226.0,604.0],[624.0,396.0],[231.0,596.0],[164.0,470.0],[1212.0,231.0],[169.0,473.0],[1165.0,91.0],[341.0,582.0],[672.0,451.0],[889.0,224.0],[378.0,322.0],[553.0,477.0],[755.0,437.0],[258.0,307.0],[428.0,488.0],[705.0,244.0],[248.0,380.0],[785.0,523.0],[703.0,287.0],[453.0,80.0],[963.0,412.0],[327.0,503.0],[702.0,248.0],[683.0,321.0],[884.0,262.0],[283.0,352.0],[749.0,434.0],[1177.0,486.0],[871.0,271.0],[580.0,362.0],[246.0,387.0],[521.0,314.0],[264.0,398.0],[189.0,351.0],[540.0,344.0],[700.0,244.0],[308.0,366.0],[932.0,530.0],[70.0,590.0],[363.0,205.0],[1218.0,488.0],[649.0,454.0],[1160.0,239.0],[921.0,284.0],[982.0,513.0],[696.0,294.0],[1242.0,415.0],[265.0,431.0],[779.0,454.0],[805.0,336.0],[1049.0,367.0],[628.0,448.0],[214.0,456.0],[774.5,318.5],[997.0,391.0],[618.0,398.0],[819.0,317.0],[401.0,473.0],[774.0,424.0],[991.0,426.0],[779.0,416.0],[733.0,354.0],[1157.0,387.0],[841.0,289.0],[829.0,293.0],[783.0,443.0],[668.0,176.0],[413.0,450.0],[489.0,459.0],[689.0,407.0],[209.0,390.0],[295.0,583.0],[968.0,456.0],[477.0,106.0],[1033.0,363.0],[483.0,368.0],[268.0,294.0],[915.0,362.0],[646.0,556.0],[193.0,460.0],[450.0,521.0],[293.0,328.0],[584.0,433.0],[822.0,433.0],[810.0,252.0],[897.0,218.0],[828.0,347.0],[1104.0,421.0],[819.0,252.0],[1010.0,383.0],[969.0,342.0],[326.0,361.0],[581.0,426.0],[652.0,443.0],[1061.0,445.0],[57.0,555.0],[898.0,393.0],[235.0,466.0],[84.0,159.0],[507.0,287.0],[959.0,236.0],[825.0,304.0],[188.0,365.0],[973.0,285.0],[1052.0,369.0],[1050.0,518.0],[718.0,326.0],[931.0,293.0],[801.0,563.0],[387.0,320.0],[296.0,357.0],[177.0,467.0],[737.0,474.0],[1209.0,347.0],[300.0,327.0],[617.0,314.0],[396.0,427.0],[662.0,449.0],[308.0,372.0],[977.0,285.0],[1104.0,471.0],[960.0,403.0],[580.0,360.0],[596.0,432.0],[788.0,256.0],[844.0,550.0],[463.5,254.0],[994.0,292.0],[942.0,288.0],[1055.0,281.0],[1071.0,353.0],[231.0,488.0],[861.0,489.0],[648.5,448.5],[661.0,446.0],[841.0,292.0],[688.0,303.0],[427.0,368.0],[333.0,352.0],[1072.0,433.0],[458.0,253.0],[1030.0,496.0],[97.0,355.0],[1068.0,319.0],[248.0,534.0],[916.0,96.0],[998.0,409.0],[1034.0,321.0],[993.0,302.0],[927.0,372.0],[1065.0,543.0],[566.0,368.0],[970.0,349.0],[1014.7,301.7],[604.0,432.0],[944.0,284.0],[773.0,449.0],[571.0,478.0],[905.0,433.0],[78.0,576.0],[162.0,216.0],[429.0,413.0],[1117.0,405.0],[102.0,358.0],[1062.0,354.0],[322.0,463.0],[212.0,461.0],[93.0,560.0],[841.0,25.0],[57.0,291.0],[639.0,452.0],[934.0,303.0],[252.0,304.0],[773.0,430.0],[478.7,358.7],[1047.0,353.0],[340.0,282.0],[239.0,509.0],[68.0,423.0],[476.0,362.0],[758.0,88.0],[1034.0,547.0],[960.0,360.0],[502.0,301.0],[1248.0,381.0],[925.0,284.0],[723.0,469.0],[1164.0,373.0],[639.0,316.0],[873.0,559.0],[522.0,460.0],[336.0,572.0],[50.0,481.0],[897.0,205.0],[1130.0,252.0],[104.0,114.0],[814.0,249.0],[1080.0,405.0],[1218.0,336.0],[1011.0,305.0],[620.0,490.0],[466.0,119.0],[697.0,287.0],[494.0,277.0],[993.0,267.0],[209.0,388.0],[328.0,412.0],[913.0,144.0],[710.0,374.0],[794.0,410.0],[555.0,466.0],[613.0,358.0],[214.0,419.0],[788.0,531.0],[794.0,322.0],[264.0,440.0],[1138.0,494.0],[688.0,451.0],[1050.0,322.0],[482.0,366.0],[160.0,477.0],[818.0,249.0],[315.0,568.0],[930.0,432.0],[1012.0,494.0],[385.0,429.0],[921.0,269.0],[221.0,415.0],[591.0,302.0],[1040.0,368.0],[783.0,463.0],[1098.0,427.0],[1164.0,384.0],[714.0,363.0],[373.0,433.0],[1064.0,401.0],[1086.0,526.0],[919.0,292.0],[984.0,289.0],[937.0,292.0],[525.0,345.0],[991.0,449.0],[644.0,455.0],[231.0,205.0],[1067.0,583.0],[552.0,470.0],[1126.0,362.0],[1176.0,383.0],[527.0,455.0],[1183.0,360.0],[891.0,456.0],[224.0,471.0],[552.0,287.0],[972.0,312.0],[329.0,571.0],[1072.0,431.0],[303.0,583.0],[669.0,451.0],[765.0,428.0],[1182.0,367.0],[82.0,388.0],[1174.0,379.0],[1117.0,411.0],[325.0,408.0],[906.0,372.0],[268.0,306.0],[990.0,263.0],[1076.0,430.0],[623.0,345.0],[575.0,366.0],[589.0,464.0],[226.0,292.0],[789.0,306.0],[581.0,476.0],[299.0,382.0],[167.0,495.0],[681.0,450.0],[1202.0,226.0],[1220.0,373.0],[900.0,254.0],[579.0,415.0],[1051.0,310.0],[784.0,439.0],[1169.0,379.0],[999.0,418.0],[57.0,433.0],[633.0,310.0],[564.0,461.0],[718.0,414.0],[879.0,269.0],[1017.0,284.0],[487.0,391.0],[764.0,147.0],[335.0,296.0],[77.0,350.0],[328.0,213.0],[1083.0,388.0],[1142.0,235.0],[179.0,483.0],[1219.0,217.0],[332.0,445.0],[634.0,379.0],[981.0,353.0],[1019.0,310.0],[507.0,512.0],[497.0,451.0],[351.0,565.0],[629.0,417.0],[831.0,293.0],[863.0,437.0],[679.0,321.0],[720.0,353.0],[806.0,412.0],[797.0,306.0],[957.0,446.0],[337.0,352.0],[858.0,273.0],[1159.0,428.0],[236.0,451.0],[493.0,501.0],[333.0,361.0],[466.0,338.0],[850.0,285.0],[206.0,455.0],[768.0,428.0],[1032.0,299.0],[343.0,334.0],[314.0,137.0],[166.0,195.0],[869.0,269.0],[390.0,291.0],[216.0,333.0],[1119.0,361.0],[311.0,372.0],[288.0,351.0],[606.0,368.0],[670.0,324.0],[1030.0,423.0],[821.0,252.0],[521.0,449.0],[268.0,290.0],[925.0,419.0],[738.0,576.0],[43.0,483.0],[699.0,232.0],[638.0,351.0],[1130.0,482.0],[312.0,346.0],[1086.0,426.0],[964.0,338.0],[945.0,433.0],[807.0,290.0],[941.0,297.0],[994.0,296.0],[875.0,428.0],[818.0,304.0],[323.0,410.0],[1068.0,271.0],[386.0,149.0],[536.0,289.0],[1152.0,386.0],[321.0,376.0],[878.0,192.0],[218.0,580.0],[698.0,240.0],[985.0,143.0],[794.0,457.0],[421.0,88.0],[417.0,487.0],[646.0,381.0],[638.0,343.0],[940.0,433.0],[793.0,290.0],[81.0,401.0],[965.0,254.0],[807.0,293.0],[640.0,396.0],[804.0,304.0],[954.0,319.0],[283.0,277.0],[1234.0,139.0],[822.0,304.0],[876.0,439.0],[792.0,297.0],[892.0,427.0],[692.0,239.0],[251.0,218.0],[780.0,446.0],[933.0,274.0],[1126.0,379.0],[591.0,272.0],[1174.0,377.0],[1037.0,430.0],[1050.0,438.0],[977.0,398.0],[93.0,545.0],[501.0,506.0],[514.0,503.0],[324.0,451.0],[931.0,297.0],[1236.0,462.0],[1027.0,419.0],[582.0,485.0],[637.0,324.0],[1036.0,419.0],[566.0,452.0],[1010.0,420.0],[567.0,482.0],[928.0,312.0],[362.0,476.0],[892.0,263.0],[965.0,342.0],[920.0,304.0],[337.0,500.0],[909.0,347.0],[683.0,288.0],[740.0,431.0],[645.0,449.0],[929.0,277.0],[336.0,518.0],[996.0,431.0],[404.0,354.0],[1072.0,574.0],[1168.0,384.0],[467.0,115.0],[1039.0,358.0],[962.0,550.0],[1277.0,369.0],[198.0,454.0],[1041.0,517.0],[362.0,496.0],[1257.0,374.0],[990.0,302.0]],"edges":[[0,356,[[798.0,304.0],[797.0,306.0]]],[0,426,[[798.0,304.0],[796,298],[792.0,297.0]]],[0,420,[[798.0,304.0],[804.0,304.0]]],[1,239,[[814.0,253.0],[814.0,249.0]]],[1,127,[[814.0,253.0],[811,253],[810.0,252.0]]],[1,131,[[814.0,253.0],[818,254],[819.0,252.0]]],[2,185,[[109.3,350.3],[101,350],[98,351],[98,352],[97,352],[97.0,355.0]]],[2,26,[[109.3,350.3],[113,348],[115,348],[115,347],[118,348],[118,349],[126.0,349.0]]],[2,206,[[109.3,350.3],[109,352],[102.0,358.0]]],[3,135,[[591.0,420.0],[586,420],[586,422],[585,423],[582,423],[581.0,426.0]]],[4,169,[[471.0,260.0],[467,254],[463.5,254.0]]],[5,135,[[565.0,432.0],[570,431],[570,430],[572,430],[576,427],[581.0,426.0]]],[6,363,[[348.0,351.0],[350,352],[350,354],[349,354],[344,360],[335,360],[333.0,361.0]]],[6,464,[[348.0,351.0],[348,347],[350,345],[356,345],[356,346],[358,346],[358,347],[361,348],[370,348],[372,349],[372,352],[373,354],[374,354],[374,357],[375,357],[375,358],[382,358],[383,356],[385,356],[385,355],[389,354],[389,353],[392,353],[392,352],[404.0,354.0]]],[6,358,[[348.0,351.0],[346,351],[344,354],[338,354],[337.0,352.0]]],[7,63,[[949.0,417.0],[954,417],[963.0,412.0]]],[7,393,[[949.0,417.0],[949,425],[945.0,433.0]]],[7,427,[[949.0,417.0],[948,415],[945,415],[944,413],[941,412],[940,410],[928,410],[927,409],[923,409],[923,410],[921,410],[921,411],[919,411],[919,412],[917,413],[908,412],[904,414],[894,423],[892.0,427.0]]],[8,67,[[879.0,267.0],[880,267],[884.0,262.0]]],[8,372,[[879.0,267.0],[875,264],[874,265],[871,265],[869.0,269.0]]],[9,388,[[622.0,362.0],[622,360],[626,359],[628,357],[628,353],[629,352],[631,351],[634,351],[635,352],[638.0,351.0]]],[10,462,[[336.0,511.0],[336.0,518.0]]],[10,473,[[336.0,511.0],[338,507],[341,505],[343,505],[348,499],[359,498],[359,497],[362.0,496.0]]],[10,64,[[336.0,511.0],[333,510],[330,505],[330,502],[327.0,503.0]]],[11,310,[[1082.0,424.0],[1077,425],[1076.0,430.0]]],[11,391,[[1082.0,424.0],[1086.0,426.0]]],[11,240,[[1082.0,424.0],[1082,419],[1079,414],[1080.0,405.0]]],[12,89,[[1253.0,415.0],[1254,417],[1252,418],[1248,418],[1248,417],[1245,417],[1242.0,415.0]]],[13,102,[[998.0,427.0],[993,425],[991.0,426.0]]],[13,327,[[998.0,427.0],[1001,427],[1002,425],[999,420],[999.0,418.0]]],[13,463,[[998.0,427.0],[996.0,431.0]]],[14,411,[[451.0,507.0],[448,506],[446,509],[443,509],[438,506],[433,506],[432,507],[427,507],[426,506],[424,507],[422,506],[420,500],[414,495],[414,492],[415,492],[415,490],[417.0,487.0]]],[15,473,[[380.0,479.0],[373,478],[370,486],[371,493],[369,494],[368,496],[362.0,496.0]]],[16,356,[[801.0,314.0],[802,312],[798,310],[797.0,306.0]]],[17,237,[[1138.0,236.0],[1138,238],[1130,245],[1129,247],[1129,252],[1130.0,252.0]]],[18,110,[[376.0,471.0],[382,472],[382,467],[385,465],[385,463],[389,462],[391,459],[396,456],[401,456],[403,454],[408,454],[410,451],[413.0,450.0]]],[19,379,[[671.0,333.0],[672,330],[671,330],[670,328],[670.0,324.0]]],[20,74,[[476.0,339.0],[476,335],[478,330],[482,324],[486,324],[486,323],[490,320],[491,312],[493,310],[495,309],[502,309],[505,311],[510,310],[513,311],[516,316],[518,316],[519,314],[521.0,314.0]]],[20,364,[[476.0,339.0],[468,339],[468,338],[466.0,338.0]]],[20,217,[[476.0,339.0],[476,346],[477,349],[479,350],[479,354],[480,355],[478.7,358.7]]],[21,26,[[134.0,346.0],[127,346],[126.0,349.0]]],[22,331,[[708.0,374.0],[708,375],[704,378],[702,383],[701,383],[698,388],[697,388],[698,399],[697,399],[696,402],[700,408],[702,409],[709,408],[711,411],[718.0,414.0]]],[22,276,[[708.0,374.0],[705,371],[705,366],[706,364],[707,364],[708,362],[713,362],[714.0,363.0]]],[23,321,[[1232.0,381.0],[1227,384],[1224,384],[1221,381],[1220.0,373.0]]],[24,338,[[316.0,256.0],[316,254],[315,254],[315,252],[314,252],[314,249],[317,246],[320,245],[322,242],[326,239],[326,237],[328,236],[330,231],[330,221],[329,219],[328,219],[328.0,213.0]]],[24,24,[[316.0,256.0],[321,256],[321,260],[317,261],[316,260],[316.0,256.0]]],[25,149,[[711.0,332.0],[715,332],[717,329],[718,329],[718.0,326.0]]],[26,76,[[126.0,349.0],[127,351],[130,351],[133,352],[133,353],[138,352],[139,353],[148,354],[149,355],[154,355],[159,352],[168,351],[169,347],[174,347],[175,346],[181,346],[183,347],[185,350],[189.0,351.0]]],[27,277,[[385.0,433.0],[381,435],[377,435],[377,434],[373.0,433.0]]],[27,268,[[385.0,433.0],[385.0,429.0]]],[27,37,[[385.0,433.0],[386,434],[391,434],[394.7,435.3]]],[28,51,[[675.0,448.0],[675,449],[672.0,451.0]]],[28,177,[[675.0,448.0],[671,443],[663,443],[661.0,446.0]]],[28,319,[[675.0,448.0],[681.0,450.0]]],[29,375,[[1110.0,359.0],[1110,358],[1114,358],[1116,359],[1117,361],[1119.0,361.0]]],[29,173,[[1110.0,359.0],[1105,359],[1105,358],[1102,357],[1099,358],[1085,358],[1085,357],[1076,356],[1076,355],[1073,354],[1073,353],[1071.0,353.0]]],[29,432,[[1110.0,359.0],[1111,363],[1118,369],[1118,371],[1123,371],[1123,372],[1125,373],[1126.0,379.0]]],[30,272,[[1040.0,372.0],[1040.0,368.0]]],[30,132,[[1040.0,372.0],[1027,373],[1023,375],[1023,376],[1016,381],[1015,383],[1010.0,383.0]]],[30,147,[[1040.0,372.0],[1040,373],[1042,374],[1045,374],[1051,372],[1052.0,369.0]]],[31,321,[[1211.0,374.0],[1213,373],[1220.0,373.0]]],[31,156,[[1211.0,374.0],[1209,371],[1210,370],[1210,364],[1212,363],[1212,361],[1211,361],[1210,358],[1209,358],[1209,354],[1208,354],[1208,349],[1209.0,347.0]]],[31,290,[[1211.0,374.0],[1210,377],[1208,378],[1200,378],[1194,380],[1194,381],[1192,381],[1192,382],[1190,383],[1187,383],[1186,382],[1176.0,383.0]]],[32,417,[[960.0,249.0],[964,250],[964,251],[965,251],[965.0,254.0]]],[32,417,[[960.0,249.0],[960,254],[962,255],[965.0,254.0]]],[32,143,[[960.0,249.0],[958,246],[959,244],[959.0,236.0]]],[33,33,[[541.0,342.0],[547,344],[549,341],[548,336],[547,335],[543,335],[541.0,342.0]]],[33,77,[[541.0,342.0],[540.0,344.0]]],[34,123,[[421.0,530.0],[423,530],[425,527],[428,526],[430,523],[434,520],[440,520],[441,521],[442,520],[445,520],[446,518],[449,518],[450.0,521.0]]],[35,95,[[210.0,453.0],[214,455],[214.0,456.0]]],[35,255,[[210.0,453.0],[210,451],[207,446],[207,441],[213,432],[213,425],[214,425],[215,423],[215,420],[214.0,419.0]]],[35,366,[[210.0,453.0],[207,453],[206.0,455.0]]],[36,179,[[678.0,318.0],[679,305],[688.0,303.0]]],[36,379,[[678.0,318.0],[675,318],[671,320],[670.0,324.0]]],[36,353,[[678.0,318.0],[679.0,321.0]]],[37,110,[[394.7,435.3],[402,437],[408,444],[411,445],[413,448],[413.0,450.0]]],[37,159,[[394.7,435.3],[396.0,427.0]]],[38,420,[[809.0,311.0],[805,309],[804.0,304.0]]],[38,99,[[809.0,311.0],[809,314],[811,315],[812,318],[818,318],[818,317],[819.0,317.0]]],[38,398,[[809.0,311.0],[812,310],[812,309],[813,309],[815,306],[818,305],[818.0,304.0]]],[39,401,[[426.0,154.0],[423,154],[419,157],[410,158],[405,160],[399,156],[396,156],[393,152],[388,152],[386.0,149.0]]],[39,433,[[426.0,154.0],[428,163],[429,163],[431,166],[436,167],[443,172],[447,186],[448,186],[449,188],[454,188],[454,189],[455,189],[456,194],[458,196],[460,202],[462,203],[464,207],[464,213],[468,217],[473,217],[473,216],[480,214],[484,214],[485,215],[497,214],[497,213],[499,213],[499,212],[501,212],[501,211],[506,211],[506,225],[505,226],[505,232],[504,233],[504,238],[505,238],[505,239],[518,239],[521,244],[521,246],[525,249],[539,253],[543,253],[543,254],[550,257],[561,258],[565,260],[565,261],[567,261],[570,265],[577,265],[584,268],[585,271],[591.0,272.0]]],[39,244,[[426.0,154.0],[426,153],[429,151],[434,149],[439,143],[447,143],[447,144],[455,144],[457,143],[461,137],[463,136],[463,133],[464,133],[464,130],[466,126],[466.0,119.0]]],[40,465,[[1078.0,542.0],[1079,547],[1077,551],[1076,551],[1075,565],[1074,568],[1072,569],[1072.0,574.0]]],[40,83,[[1078.0,542.0],[1078,538],[1079,538],[1086,530],[1092,530],[1095,528],[1097,528],[1099,527],[1099,526],[1101,526],[1101,525],[1104,524],[1106,521],[1110,518],[1113,518],[1115,516],[1117,516],[1118,514],[1120,514],[1122,513],[1122,512],[1129,511],[1129,510],[1137,510],[1139,511],[1139,512],[1141,512],[1142,514],[1144,514],[1148,518],[1150,518],[1150,519],[1161,524],[1166,524],[1169,522],[1181,522],[1181,521],[1184,521],[1185,522],[1194,522],[1198,527],[1200,527],[1200,528],[1206,528],[1206,527],[1212,524],[1212,512],[1211,511],[1212,510],[1212,504],[1213,504],[1216,495],[1217,493],[1218,493],[1219,490],[1218.0,488.0]]],[40,193,[[1078.0,542.0],[1071,542],[1070,541],[1065.0,543.0]]],[41,403,[[1133.0,381.0],[1134,383],[1136,383],[1136,384],[1139,385],[1139,386],[1143,386],[1143,385],[1150,385],[1152.0,386.0]]],[41,432,[[1133.0,381.0],[1129,381],[1128,379],[1126.0,379.0]]],[41,289,[[1133.0,381.0],[1134,379],[1139,375],[1139,371],[1138,370],[1139,359],[1138,356],[1135,354],[1135,352],[1131,352],[1130,355],[1129,355],[1129,357],[1128,357],[1126,360],[1126.0,362.0]]],[42,294,[[209.0,480.0],[208,477],[211,474],[215,474],[224.0,471.0]]],[43,45,[[226.0,604.0],[226,598],[228,597],[228,596],[231.0,596.0]]],[44,136,[[624.0,396.0],[634,397],[635,402],[639,402],[639,403],[640,403],[642,409],[642,416],[645,420],[644,421],[644,424],[643,424],[643,426],[642,426],[642,428],[641,428],[642,439],[651,441],[652.0,443.0]]],[45,406,[[231.0,596.0],[230,592],[229,592],[226,588],[222,586],[220,583],[218,582],[218.0,580.0]]],[45,114,[[231.0,596.0],[233,596],[234,598],[236,598],[237,600],[240,601],[249,600],[249,599],[253,597],[258,597],[263,594],[268,587],[270,587],[270,586],[274,583],[278,583],[278,584],[281,584],[282,585],[288,584],[290,582],[295.0,583.0]]],[46,154,[[164.0,470.0],[168,465],[171,464],[174,464],[174,465],[177,466],[177.0,467.0]]],[47,320,[[1212.0,231.0],[1208,230],[1206,229],[1205,227],[1202.0,226.0]]],[47,342,[[1212.0,231.0],[1215,230],[1215,228],[1218,223],[1219.0,217.0]]],[47,241,[[1212.0,231.0],[1212,239],[1213,239],[1214,241],[1216,248],[1216,260],[1215,261],[1215,264],[1216,265],[1216,269],[1217,269],[1217,279],[1218,280],[1218,283],[1219,283],[1219,285],[1223,289],[1227,290],[1229,292],[1229,294],[1232,296],[1236,308],[1237,308],[1238,310],[1238,316],[1236,320],[1232,321],[1225,319],[1217,319],[1214,322],[1214,326],[1217,328],[1218.0,336.0]]],[48,154,[[169.0,473.0],[176,471],[177.0,467.0]]],[49,423,[[1165.0,91.0],[1170,90],[1172,89],[1172,88],[1178,88],[1178,87],[1184,85],[1189,85],[1196,83],[1208,85],[1209,86],[1220,86],[1224,93],[1227,110],[1231,112],[1231,113],[1237,118],[1237,122],[1236,124],[1235,124],[1235,127],[1234,128],[1234.0,139.0]]],[50,234,[[341.0,582.0],[340,578],[336,575],[336.0,572.0]]],[51,319,[[672.0,451.0],[672,458],[679,458],[681,455],[681.0,450.0]]],[51,300,[[672.0,451.0],[669.0,451.0]]],[52,381,[[889.0,224.0],[879,225],[874,228],[871,228],[869,230],[863,231],[861,235],[858,237],[856,236],[851,236],[851,237],[849,237],[847,240],[841,244],[840,248],[836,252],[832,252],[831,253],[823,253],[821.0,252.0]]],[52,128,[[889.0,224.0],[894,222],[897.0,218.0]]],[52,67,[[889.0,224.0],[889,231],[893,238],[893,244],[887,249],[886,254],[884,257],[884.0,262.0]]],[53,152,[[378.0,322.0],[379,321],[383,321],[383,320],[387.0,320.0]]],[54,288,[[553.0,477.0],[549,477],[545,475],[547,471],[552.0,470.0]]],[54,288,[[553.0,477.0],[553,471],[552.0,470.0]]],[54,450,[[553.0,477.0],[555,477],[562,483],[565,481],[567.0,482.0]]],[55,301,[[755.0,437.0],[757,436],[760,431],[764,430],[765.0,428.0]]],[55,199,[[755.0,437.0],[755,439],[756,439],[759,443],[762,443],[762,444],[769,447],[769,448],[773.0,449.0]]],[55,69,[[755.0,437.0],[752,437],[752,436],[749.0,434.0]]],[56,308,[[258.0,307.0],[267,307],[267,306],[268.0,306.0]]],[57,411,[[428.0,488.0],[426,489],[426,490],[421,490],[420,488],[417.0,487.0]]],[58,167,[[705.0,244.0],[712,240],[714,240],[722,244],[724,244],[724,245],[726,246],[736,246],[740,244],[751,245],[752,246],[760,246],[761,247],[764,247],[769,253],[773,254],[775,256],[781,256],[782,255],[788.0,256.0]]],[58,65,[[705.0,244.0],[704,247],[702.0,248.0]]],[58,78,[[705.0,244.0],[700.0,244.0]]],[59,73,[[248.0,380.0],[248,386],[246.0,387.0]]],[59,68,[[248.0,380.0],[250,377],[252,376],[257,376],[257,375],[259,375],[260,373],[263,372],[263,371],[267,368],[267,364],[270,361],[277,359],[277,357],[279,354],[283.0,352.0]]],[59,248,[[248.0,380.0],[246,379],[239,379],[236,378],[236,377],[230,377],[229,379],[219,380],[215,382],[215,383],[212,384],[211,387],[209.0,388.0]]],[60,273,[[785.0,523.0],[785,521],[783,519],[783,511],[786,508],[788,508],[790,504],[791,504],[791,496],[790,496],[789,494],[789,486],[787,482],[786,482],[786,481],[782,481],[781,478],[781,476],[783,474],[783.0,463.0]]],[61,88,[[703.0,287.0],[701,293],[700,293],[700,294],[696.0,294.0]]],[61,245,[[703.0,287.0],[697.0,287.0]]],[61,65,[[703.0,287.0],[704,287],[704,282],[706,279],[706,275],[707,274],[705,269],[704,269],[703,265],[702,265],[699,261],[699,257],[701,255],[702.0,248.0]]],[62,116,[[453.0,80.0],[456,80],[457,79],[458,80],[463,80],[466,82],[467,87],[471,89],[474,89],[477.0,106.0]]],[63,102,[[963.0,412.0],[966,416],[968,416],[968,417],[971,418],[985,419],[985,421],[988,422],[991.0,426.0]]],[63,164,[[963.0,412.0],[964,411],[964,403],[960.0,403.0]]],[65,78,[[702.0,248.0],[700,247],[700.0,244.0]]],[66,179,[[683.0,321.0],[683,317],[685,316],[686,313],[687,313],[690,309],[690,306],[688.0,303.0]]],[66,353,[[683.0,321.0],[679.0,321.0]]],[66,149,[[683.0,321.0],[683,322],[691,322],[691,323],[694,323],[694,324],[696,324],[696,325],[701,328],[718.0,326.0]]],[67,453,[[884.0,262.0],[892.0,263.0]]],[68,377,[[283.0,352.0],[283,353],[285,354],[287,353],[288.0,351.0]]],[68,377,[[283.0,352.0],[283,350],[288,350],[288.0,351.0]]],[69,301,[[749.0,434.0],[749,433],[751,432],[751,430],[756,429],[756,428],[759,426],[762,426],[765.0,428.0]]],[69,459,[[749.0,434.0],[745,434],[744,432],[740.0,431.0]]],[70,259,[[1177.0,486.0],[1175,486],[1169,491],[1151,492],[1148,493],[1148,494],[1138.0,494.0]]],[71,372,[[871.0,271.0],[870,271],[869.0,269.0]]],[71,332,[[871.0,271.0],[876,271],[879.0,269.0]]],[71,332,[[871.0,271.0],[871,275],[873,277],[877,277],[880,275],[880,269],[879.0,269.0]]],[72,378,[[580.0,362.0],[589,361],[589,362],[591,363],[591,366],[592,366],[592,367],[601,370],[604,370],[606.0,368.0]]],[72,312,[[580.0,362.0],[577,366],[575.0,366.0]]],[73,75,[[246.0,387.0],[247,389],[249,389],[251,393],[258,398],[264.0,398.0]]],[73,113,[[246.0,387.0],[237,386],[235,387],[235,388],[233,388],[232,390],[209.0,390.0]]],[76,145,[[189.0,351.0],[190,355],[189,356],[189,359],[188,359],[188.0,365.0]]],[76,374,[[189.0,351.0],[192,350],[192,347],[193,347],[195,344],[198,343],[199,341],[201,341],[205,336],[216.0,333.0]]],[77,283,[[540.0,344.0],[536,343],[536,342],[530,342],[528,341],[525.0,345.0]]],[77,194,[[540.0,344.0],[540,346],[544,352],[546,353],[552,353],[552,354],[557,358],[557,360],[558,360],[562,365],[565,366],[566.0,368.0]]],[78,407,[[700.0,244.0],[699,244],[698.0,240.0]]],[79,376,[[308.0,366.0],[310,368],[311.0,372.0]]],[79,161,[[308.0,366.0],[306,366],[306,372],[308.0,372.0]]],[79,134,[[308.0,366.0],[308,364],[313,361],[317,361],[318,360],[326.0,361.0]]],[80,469,[[932.0,530.0],[932,532],[936,535],[936,536],[946,536],[953,539],[953,540],[956,540],[960,542],[962,544],[962.0,550.0]]],[80,87,[[932.0,530.0],[935,524],[944,522],[944,518],[945,518],[946,516],[953,514],[956,512],[959,508],[962,508],[963,510],[972,510],[972,511],[974,512],[982.0,513.0]]],[80,232,[[932.0,530.0],[927,530],[920,533],[920,534],[917,535],[917,536],[913,536],[913,537],[910,538],[901,539],[901,538],[894,537],[894,542],[893,542],[890,551],[885,554],[885,561],[873.0,559.0]]],[81,202,[[70.0,590.0],[70,586],[78.0,576.0]]],[82,338,[[363.0,205.0],[360,206],[359,208],[356,208],[355,209],[338,209],[337,210],[332,210],[328.0,213.0]]],[84,176,[[649.0,454.0],[649,452],[648,452],[648.5,448.5]]],[84,285,[[649.0,454.0],[648,455],[644.0,455.0]]],[84,176,[[649.0,454.0],[652,454],[653,451],[651,449],[648.5,448.5]]],[85,237,[[1160.0,239.0],[1157,244],[1150,244],[1149,245],[1138,246],[1130.0,252.0]]],[85,340,[[1160.0,239.0],[1158,237],[1153,237],[1148,235],[1142.0,235.0]]],[85,320,[[1160.0,239.0],[1161,238],[1174,236],[1174,235],[1180,233],[1180,232],[1184,229],[1194,229],[1195,228],[1198,228],[1198,227],[1200,226],[1202.0,226.0]]],[86,86,[[921.0,284.0],[919,287],[917,287],[917,286],[914,284],[913,281],[914,280],[918,280],[918,281],[921,282],[921.0,284.0]]],[86,228,[[921.0,284.0],[925.0,284.0]]],[87,224,[[982.0,513.0],[988,516],[993,516],[998,522],[1002,523],[1002,524],[1006,526],[1007,528],[1010,528],[1010,529],[1011,529],[1014,533],[1017,534],[1017,535],[1027,538],[1030,545],[1034.0,547.0]]],[87,357,[[982.0,513.0],[980,509],[980,502],[979,501],[979,482],[974,476],[972,475],[970,471],[970,466],[968,465],[968,463],[964,460],[961,460],[959,458],[959,456],[957,454],[957.0,446.0]]],[88,245,[[696.0,294.0],[696,289],[697.0,287.0]]],[88,179,[[696.0,294.0],[693,296],[693,299],[690,300],[688.0,303.0]]],[89,227,[[1242.0,415.0],[1243,414],[1243,409],[1241,405],[1242,404],[1242,401],[1250,392],[1250,386],[1248.0,381.0]]],[89,443,[[1242.0,415.0],[1240,419],[1234,424],[1231,433],[1230,433],[1228,436],[1227,441],[1226,441],[1226,452],[1227,452],[1236.0,462.0]]],[90,361,[[265.0,431.0],[261,431],[258,433],[257,436],[253,436],[252,438],[250,438],[249,441],[247,442],[245,446],[242,447],[242,448],[238,448],[236.0,451.0]]],[90,399,[[265.0,431.0],[265,430],[268,429],[270,426],[272,426],[272,425],[278,422],[281,421],[291,422],[294,418],[295,418],[297,412],[300,410],[300,406],[305,403],[308,403],[308,404],[310,404],[313,406],[313,407],[314,407],[314,410],[323.0,410.0]]],[90,258,[[265.0,431.0],[265,433],[268,434],[268,436],[264,438],[264.0,440.0]]],[91,430,[[779.0,454.0],[781,449],[780.0,446.0]]],[91,199,[[779.0,454.0],[775,453],[773.0,449.0]]],[91,273,[[779.0,454.0],[780,461],[781,463],[783.0,463.0]]],[92,92,[[805.0,336.0],[805,339],[803,342],[801,342],[802,336],[805.0,336.0]]],[92,129,[[805.0,336.0],[806,336],[807,334],[809,334],[812,332],[816,332],[819,340],[822,341],[822,344],[825,347],[828.0,347.0]]],[93,218,[[1049.0,367.0],[1048,359],[1047,359],[1047.0,353.0]]],[93,272,[[1049.0,367.0],[1040.0,368.0]]],[93,147,[[1049.0,367.0],[1052.0,369.0]]],[94,213,[[628.0,448.0],[631,450],[632,452],[639.0,452.0]]],[95,209,[[214.0,456.0],[214,458],[212.0,461.0]]],[95,361,[[214.0,456.0],[219,456],[219,454],[221,453],[230,454],[232,453],[232,452],[236.0,451.0]]],[96,315,[[774.5,318.5],[775,317],[776,317],[776,314],[779,313],[780,310],[785,309],[787,306],[789.0,306.0]]],[96,257,[[774.5,318.5],[776,320],[783,320],[786,322],[790,319],[794,319],[794.0,322.0]]],[96,149,[[774.5,318.5],[768,318],[759,321],[747,320],[747,321],[742,321],[738,324],[737,323],[728,323],[727,324],[720,324],[718.0,326.0]]],[96,354,[[774.5,318.5],[773,320],[773,323],[772,323],[772,324],[769,324],[766,325],[766,326],[764,326],[755,336],[747,337],[746,339],[742,341],[732,340],[729,341],[729,342],[724,343],[722,347],[721,347],[720.0,353.0]]],[97,132,[[997.0,391.0],[998,391],[999,388],[1003,386],[1003,385],[1005,385],[1005,384],[1007,384],[1007,383],[1010.0,383.0]]],[97,189,[[997.0,391.0],[998,400],[999,401],[997,405],[998.0,409.0]]],[97,437,[[997.0,391.0],[992,391],[985,393],[984,396],[977.0,398.0]]],[98,323,[[618.0,398.0],[612,399],[611,398],[606,398],[602,396],[598,396],[598,395],[595,394],[595,392],[593,389],[587,388],[585,391],[585,396],[583,398],[580,398],[579,399],[578,404],[577,404],[576,409],[575,409],[575,413],[579.0,415.0]]],[99,451,[[819.0,317.0],[821,321],[825,321],[825,322],[828,323],[830,322],[835,322],[837,323],[837,328],[840,331],[842,331],[844,330],[844,329],[853,328],[853,329],[857,332],[857,336],[858,336],[859,338],[867,338],[873,330],[876,329],[877,327],[880,327],[881,326],[884,327],[888,332],[904,332],[904,331],[907,330],[907,329],[911,328],[912,324],[915,321],[921,321],[924,316],[926,315],[928.0,312.0]]],[99,424,[[819.0,317.0],[819,313],[822,308],[822.0,304.0]]],[100,100,[[401.0,473.0],[401,469],[398,467],[396,467],[395,470],[399,473],[401.0,473.0]]],[100,411,[[401.0,473.0],[404,474],[404,475],[406,475],[406,476],[407,476],[410,480],[413,481],[413,482],[415,482],[417,484],[417.0,487.0]]],[101,367,[[774.0,424.0],[769,425],[768.0,428.0]]],[101,103,[[774.0,424.0],[776,421],[778,421],[779.0,416.0]]],[101,216,[[774.0,424.0],[773.0,430.0]]],[102,463,[[991.0,426.0],[991,429],[990,430],[991,431],[996.0,431.0]]],[103,252,[[779.0,416.0],[773,414],[773,413],[770,413],[770,412],[768,411],[769,407],[772,405],[782,406],[784,407],[784,408],[787,408],[792,411],[794.0,410.0]]],[103,355,[[779.0,416.0],[790,416],[790,417],[792,418],[793,417],[798,417],[798,416],[800,416],[800,415],[804,412],[806.0,412.0]]],[104,354,[[733.0,354.0],[729,355],[727,354],[727,353],[720.0,353.0]]],[105,275,[[1157.0,387.0],[1162,387],[1164.0,384.0]]],[105,403,[[1157.0,387.0],[1156,389],[1153,389],[1152.0,386.0]]],[105,403,[[1157.0,387.0],[1156,385],[1152,385],[1152.0,386.0]]],[106,178,[[841.0,289.0],[841.0,292.0]]],[106,351,[[841.0,289.0],[832,290],[831.0,293.0]]],[106,365,[[841.0,289.0],[842,287],[849,286],[850.0,285.0]]],[107,144,[[829.0,293.0],[828,299],[825.0,304.0]]],[107,394,[[829.0,293.0],[823,288],[823,285],[819,283],[816,283],[813,285],[808,286],[807.0,290.0]]],[108,430,[[783.0,443.0],[782,443],[780.0,446.0]]],[108,409,[[783.0,443.0],[787,446],[788,450],[789,450],[790,453],[791,453],[794.0,457.0]]],[108,325,[[783.0,443.0],[784.0,439.0]]],[109,387,[[668.0,176.0],[668,179],[671,181],[673,184],[671,193],[674,195],[675,206],[677,212],[678,212],[679,217],[680,217],[683,221],[685,221],[685,222],[687,222],[687,223],[689,223],[689,224],[692,224],[697,226],[697,227],[699,227],[699.0,232.0]]],[110,111,[[413.0,450.0],[416,450],[423,455],[433,456],[441,460],[448,460],[452,458],[455,458],[455,457],[460,457],[460,456],[463,457],[463,458],[466,458],[468,460],[477,460],[480,458],[489.0,459.0]]],[111,233,[[489.0,459.0],[489,460],[491,461],[509,461],[510,460],[515,461],[516,460],[522.0,460.0]]],[111,348,[[489.0,459.0],[491,456],[491,452],[492,452],[492,451],[497.0,451.0]]],[112,419,[[689.0,407.0],[683,407],[683,408],[680,409],[673,410],[673,412],[671,413],[667,413],[664,408],[659,408],[653,401],[651,401],[651,400],[649,400],[649,399],[647,399],[647,398],[645,398],[645,397],[640.0,396.0]]],[113,270,[[209.0,390.0],[208,393],[209,393],[216,402],[217,402],[221.0,415.0]]],[115,357,[[968.0,456.0],[969,453],[965,450],[963,445],[957.0,446.0]]],[116,467,[[477.0,106.0],[470,114],[467.0,115.0]]],[116,335,[[477.0,106.0],[480,107],[480,108],[483,110],[484,113],[485,113],[486,120],[493,126],[496,135],[503,138],[509,138],[509,137],[511,136],[516,137],[524,144],[526,148],[527,148],[527,150],[528,150],[534,157],[537,157],[537,158],[540,159],[540,160],[543,162],[546,168],[552,171],[560,170],[560,169],[562,169],[565,165],[566,165],[566,163],[567,163],[567,161],[568,161],[569,152],[571,146],[574,143],[580,141],[588,132],[590,131],[598,131],[598,135],[600,140],[601,141],[607,141],[609,140],[611,137],[613,137],[615,134],[625,129],[625,128],[627,128],[630,122],[628,116],[629,105],[630,105],[633,101],[642,100],[642,99],[645,97],[646,94],[651,90],[660,90],[661,89],[665,90],[668,95],[668,99],[670,100],[671,102],[678,106],[686,107],[691,109],[691,110],[693,110],[701,119],[703,119],[703,120],[707,123],[708,130],[710,131],[710,133],[715,136],[718,140],[724,142],[724,143],[729,146],[740,145],[740,144],[743,143],[743,142],[752,142],[760,147],[764.0,147.0]]],[117,132,[[1033.0,363.0],[1029,364],[1028,366],[1024,367],[1023,369],[1020,370],[1020,371],[1011,379],[1010.0,383.0]]],[117,272,[[1033.0,363.0],[1034,364],[1039,364],[1040.0,368.0]]],[117,468,[[1033.0,363.0],[1034,358],[1039.0,358.0]]],[118,283,[[483.0,368.0],[492,362],[497,362],[498,363],[503,363],[505,362],[510,355],[511,348],[513,348],[516,346],[525.0,345.0]]],[118,262,[[483.0,368.0],[482,368],[482.0,366.0]]],[118,334,[[483.0,368.0],[483,375],[482,377],[485,378],[487,381],[487.0,391.0]]],[119,308,[[268.0,294.0],[268.0,306.0]]],[119,383,[[268.0,294.0],[268.0,290.0]]],[119,215,[[268.0,294.0],[262,294],[259,296],[252.0,304.0]]],[120,192,[[915.0,362.0],[924,367],[925,369],[924,372],[927.0,372.0]]],[120,139,[[915.0,362.0],[915,363],[914,363],[914,366],[916,369],[916,378],[915,378],[914,382],[910,385],[908,388],[903,390],[902,392],[898.0,393.0]]],[120,457,[[915.0,362.0],[914,359],[912,358],[909,353],[908,350],[909.0,347.0]]],[121,243,[[646.0,556.0],[645,553],[641,550],[639,546],[638,540],[641,535],[641,530],[640,530],[640,521],[638,519],[637,513],[629,506],[627,498],[620,492],[620.0,490.0]]],[121,462,[[646.0,556.0],[643,558],[638,558],[633,555],[631,555],[631,554],[618,554],[616,553],[616,552],[613,552],[612,551],[610,552],[604,552],[603,553],[593,553],[590,552],[584,544],[579,542],[579,541],[575,538],[562,539],[560,536],[540,536],[537,535],[533,530],[520,530],[517,531],[518,541],[515,544],[508,546],[508,547],[499,550],[499,551],[497,552],[494,552],[489,558],[485,558],[485,557],[482,556],[477,556],[475,559],[468,562],[460,562],[455,556],[453,556],[453,555],[448,552],[438,552],[430,548],[421,548],[419,549],[419,550],[409,550],[408,549],[403,550],[403,551],[401,552],[400,557],[398,558],[389,557],[386,556],[386,555],[375,554],[375,553],[370,553],[367,555],[365,554],[365,553],[358,550],[357,548],[354,547],[354,544],[352,542],[352,540],[345,535],[344,531],[342,530],[340,526],[340,523],[338,519],[336.0,518.0]]],[121,385,[[646.0,556.0],[654,556],[655,558],[657,558],[659,559],[659,560],[663,560],[667,562],[668,564],[670,564],[673,566],[676,565],[676,564],[687,564],[687,563],[692,562],[698,564],[702,570],[708,574],[714,574],[715,575],[716,574],[732,574],[738.0,576.0]]],[122,471,[[193.0,460.0],[192,459],[192,456],[193,456],[194,454],[198.0,454.0]]],[122,154,[[193.0,460.0],[192,462],[189,462],[186,464],[184,464],[181,467],[177.0,467.0]]],[122,471,[[193.0,460.0],[195,460],[198,458],[198.0,454.0]]],[124,157,[[293.0,328.0],[294,330],[297,330],[298,328],[300.0,327.0]]],[125,166,[[584.0,433.0],[588,434],[590,431],[596.0,432.0]]],[125,135,[[584.0,433.0],[584,429],[583,427],[581.0,426.0]]],[125,448,[[584.0,433.0],[575,436],[574,438],[569,439],[569,440],[566,442],[566,447],[565,448],[566.0,452.0]]],[126,139,[[822.0,433.0],[822,427],[823,426],[822,417],[828,412],[829,408],[836,408],[837,407],[844,407],[846,408],[847,406],[868,407],[869,406],[873,406],[873,405],[878,405],[882,403],[885,403],[885,402],[890,400],[890,399],[892,399],[892,398],[897,398],[898.0,393.0]]],[126,325,[[822.0,433.0],[818,433],[817,434],[813,434],[812,433],[809,433],[808,434],[795,434],[784.0,439.0]]],[126,352,[[822.0,433.0],[830,437],[837,437],[839,435],[863.0,437.0]]],[127,239,[[810.0,252.0],[810,249],[814.0,249.0]]],[127,167,[[810.0,252.0],[805,252],[803,254],[797,254],[796,255],[793,255],[793,256],[788.0,256.0]]],[128,236,[[897.0,218.0],[897.0,205.0]]],[128,143,[[897.0,218.0],[901,219],[903,223],[905,224],[909,224],[909,225],[919,224],[919,225],[922,226],[929,226],[930,227],[932,226],[937,226],[937,227],[943,228],[947,233],[949,233],[949,234],[951,235],[959.0,236.0]]],[130,274,[[1104.0,421.0],[1100,422],[1098.0,427.0]]],[130,274,[[1104.0,421.0],[1103,426],[1102,426],[1101,428],[1098.0,427.0]]],[130,305,[[1104.0,421.0],[1104,420],[1108,417],[1109,414],[1111,414],[1112,412],[1117.0,411.0]]],[131,264,[[819.0,252.0],[818.0,249.0]]],[133,392,[[969.0,342.0],[972,340],[973,337],[972,334],[965,334],[965,337],[964.0,338.0]]],[133,195,[[969.0,342.0],[969,347],[970.0,349.0]]],[133,454,[[969.0,342.0],[965.0,342.0]]],[136,177,[[652.0,443.0],[656,443],[656,444],[661.0,446.0]]],[136,176,[[652.0,443.0],[651,446],[650,446],[648.5,448.5]]],[137,391,[[1061.0,445.0],[1077,444],[1079,441],[1082,440],[1082,439],[1085,437],[1086.0,426.0]]],[137,436,[[1061.0,445.0],[1058,442],[1057,439],[1050.0,438.0]]],[137,163,[[1061.0,445.0],[1061,447],[1059,450],[1059,454],[1060,454],[1061,458],[1068,464],[1073,464],[1076,466],[1078,466],[1080,467],[1082,471],[1083,471],[1083,470],[1093,470],[1096,472],[1104.0,471.0]]],[138,202,[[57.0,555.0],[59,553],[62,553],[62,556],[64,556],[64,557],[68,560],[68,562],[73,564],[74,566],[74,572],[75,572],[75,574],[78.0,576.0]]],[139,307,[[898.0,393.0],[897,393],[894,389],[892,384],[897,378],[905,377],[907,374],[906.0,372.0]]],[140,361,[[235.0,466.0],[234,465],[234,461],[237,455],[236,454],[236.0,451.0]]],[141,238,[[84.0,159.0],[80,157],[78,154],[78,143],[80,136],[80,131],[79,131],[80,126],[83,124],[91,124],[91,123],[93,123],[93,122],[97,120],[98,118],[100,118],[101,116],[104.0,114.0]]],[141,371,[[84.0,159.0],[91,156],[96,159],[96,160],[98,160],[101,162],[104,162],[110,165],[120,165],[120,166],[123,167],[128,172],[128,176],[129,176],[130,179],[130,185],[131,185],[133,188],[139,190],[143,190],[143,191],[147,191],[148,192],[159,191],[166.0,195.0]]],[141,212,[[84.0,159.0],[83,161],[83,167],[80,172],[80,175],[79,176],[78,185],[77,185],[74,190],[74,196],[75,196],[77,199],[77,215],[76,216],[76,219],[75,219],[75,221],[70,224],[66,229],[64,230],[57,230],[55,231],[51,236],[48,237],[47,241],[46,241],[45,245],[44,245],[41,252],[41,259],[43,260],[45,265],[44,266],[44,269],[43,272],[42,272],[42,274],[40,275],[40,277],[34,279],[34,287],[39,287],[40,288],[44,288],[47,290],[57.0,291.0]]],[142,226,[[507.0,287.0],[508,290],[507,295],[504,297],[504,301],[502.0,301.0]]],[142,246,[[507.0,287.0],[499,284],[498,279],[496,278],[496,277],[494.0,277.0]]],[142,402,[[507.0,287.0],[508,287],[512,281],[517,281],[518,282],[521,281],[522,282],[532,284],[532,286],[536.0,289.0]]],[143,408,[[959.0,236.0],[960,235],[960,230],[961,228],[955,218],[955,214],[957,213],[960,207],[959,192],[961,188],[963,175],[964,173],[969,170],[969,167],[971,166],[971,164],[972,164],[972,162],[975,156],[976,156],[976,154],[984,147],[985.0,143.0]]],[144,424,[[825.0,304.0],[822.0,304.0]]],[144,178,[[825.0,304.0],[825,305],[830,305],[831,303],[834,303],[834,302],[836,302],[836,301],[844,301],[845,296],[843,293],[841.0,292.0]]],[145,416,[[188.0,365.0],[180,366],[179,369],[175,371],[169,371],[167,368],[163,368],[156,374],[155,377],[154,377],[152,380],[149,381],[145,379],[142,379],[142,380],[140,381],[140,384],[139,384],[137,387],[132,387],[124,383],[121,383],[121,384],[119,385],[112,385],[111,384],[107,384],[107,383],[103,383],[103,384],[101,385],[99,391],[95,394],[90,401],[88,402],[83,402],[81.0,401.0]]],[145,248,[[188.0,365.0],[190,366],[190,368],[193,373],[193,377],[195,381],[196,381],[197,385],[199,385],[199,386],[201,387],[207,387],[209.0,388.0]]],[146,475,[[973.0,285.0],[972,290],[967,298],[967,302],[969,303],[990.0,302.0]]],[146,198,[[973.0,285.0],[970,281],[961,282],[955,279],[950,281],[949,283],[944.0,284.0]]],[146,162,[[973.0,285.0],[977.0,285.0]]],[147,339,[[1052.0,369.0],[1053,368],[1058,369],[1060,374],[1061,374],[1065,379],[1067,380],[1074,380],[1076,383],[1083.0,388.0]]],[148,465,[[1050.0,518.0],[1050,525],[1052,528],[1052,530],[1053,530],[1054,532],[1054,537],[1055,539],[1056,539],[1056,541],[1058,544],[1057,556],[1055,558],[1055,565],[1057,566],[1058,568],[1060,568],[1063,570],[1064,572],[1066,572],[1066,573],[1068,574],[1072.0,574.0]]],[150,228,[[931.0,293.0],[930,293],[929,289],[926,288],[925.0,284.0]]],[150,282,[[931.0,293.0],[937.0,292.0]]],[150,442,[[931.0,293.0],[931.0,297.0]]],[151,256,[[801.0,563.0],[800,558],[794,549],[794,542],[793,542],[792,535],[791,533],[788.0,531.0]]],[151,385,[[801.0,563.0],[784,574],[781,574],[780,575],[779,574],[773,574],[771,576],[764,579],[757,579],[757,581],[754,584],[739,586],[735,583],[735,580],[736,580],[738.0,576.0]]],[151,168,[[801.0,563.0],[811,562],[813,564],[815,564],[818,569],[818,575],[819,578],[820,578],[821,583],[822,583],[829,591],[831,592],[838,592],[839,593],[849,592],[859,581],[858,570],[861,566],[864,565],[864,564],[866,564],[868,558],[860,548],[855,548],[850,550],[844.0,550.0]]],[152,373,[[387.0,320.0],[387,317],[388,317],[388,314],[389,313],[385,307],[385,296],[387,291],[390.0,291.0]]],[152,464,[[387.0,320.0],[393,323],[397,327],[398,330],[398,338],[400,340],[405,342],[406,351],[405,351],[404.0,354.0]]],[153,377,[[296.0,357.0],[296,355],[295,355],[292,351],[288.0,351.0]]],[155,229,[[737.0,474.0],[736,471],[731,471],[728,469],[723.0,469.0]]],[156,241,[[1209.0,347.0],[1215,337],[1218.0,336.0]]],[156,302,[[1209.0,347.0],[1205,347],[1198,356],[1193,358],[1193,361],[1194,362],[1193,367],[1190,366],[1182.0,367.0]]],[157,308,[[300.0,327.0],[297,319],[294,316],[287,313],[280,312],[271,308],[270,306],[268.0,306.0]]],[157,390,[[300.0,327.0],[302,327],[304,328],[305,330],[308,330],[309,331],[310,333],[310,342],[312.0,346.0]]],[158,271,[[617.0,314.0],[613,312],[610,314],[604,314],[601,310],[600,310],[600,307],[596,306],[596,305],[593,305],[591.0,302.0]]],[159,204,[[396.0,427.0],[396,423],[398,421],[406,420],[409,422],[417,422],[420,420],[421,418],[426,416],[429.0,413.0]]],[159,268,[[396.0,427.0],[391,427],[385.0,429.0]]],[160,300,[[662.0,449.0],[667,449],[669,450],[669.0,451.0]]],[160,300,[[662.0,449.0],[662,454],[667,454],[669.0,451.0]]],[160,177,[[662.0,449.0],[661.0,446.0]]],[161,317,[[308.0,372.0],[308,378],[307,380],[305,382],[299.0,382.0]]],[161,376,[[308.0,372.0],[311.0,372.0]]],[162,281,[[977.0,285.0],[979,289],[984.0,289.0]]],[162,281,[[977.0,285.0],[978,282],[982,283],[984,285],[984.0,289.0]]],[165,312,[[580.0,360.0],[574,361],[575.0,366.0]]],[165,446,[[580.0,360.0],[583,355],[587,354],[596,349],[604,348],[606,347],[609,343],[612,345],[617,344],[622,335],[624,335],[624,332],[625,329],[626,329],[626,327],[632,327],[637.0,324.0]]],[166,197,[[596.0,432.0],[598,431],[604.0,432.0]]],[166,197,[[596.0,432.0],[596,438],[598,440],[602,440],[602,438],[603,438],[604,436],[604.0,432.0]]],[167,415,[[788.0,256.0],[785,278],[786,281],[788,281],[789,285],[793.0,290.0]]],[169,183,[[463.5,254.0],[464,252],[461,248],[458,250],[458.0,253.0]]],[169,373,[[463.5,254.0],[461,262],[460,262],[457,267],[453,269],[452,272],[447,272],[442,270],[439,270],[439,271],[437,272],[437,275],[434,278],[434,287],[433,288],[434,291],[431,293],[430,297],[426,301],[423,301],[421,298],[416,296],[396,296],[390.0,291.0]]],[169,183,[[463.5,254.0],[459,254],[459,253],[458.0,253.0]]],[170,247,[[994.0,292.0],[996,292],[996,289],[997,289],[998,287],[998,278],[997,278],[997,276],[996,276],[994,273],[993.0,267.0]]],[170,396,[[994.0,292.0],[994.0,296.0]]],[170,281,[[994.0,292.0],[986,291],[984,290],[984.0,289.0]]],[171,198,[[942.0,288.0],[944.0,284.0]]],[171,282,[[942.0,288.0],[939,289],[937.0,292.0]]],[171,395,[[942.0,288.0],[943,289],[943,294],[942,297],[941.0,297.0]]],[172,400,[[1055.0,281.0],[1058,277],[1064,275],[1064,274],[1068.0,271.0]]],[174,294,[[231.0,488.0],[233,486],[233,482],[230,478],[228,472],[227,472],[227,471],[224.0,471.0]]],[175,409,[[861.0,489.0],[850,490],[849,488],[845,485],[839,485],[837,484],[837,482],[833,479],[833,476],[829,471],[829,469],[826,468],[826,467],[824,467],[824,466],[822,466],[822,465],[820,465],[817,463],[812,457],[808,455],[802,457],[794.0,457.0]]],[176,460,[[648.5,448.5],[645.0,449.0]]],[178,351,[[841.0,292.0],[840,292],[837,296],[834,296],[831.0,293.0]]],[180,464,[[427.0,368.0],[421,368],[415,366],[404.0,354.0]]],[180,222,[[427.0,368.0],[429,367],[436,367],[440,369],[443,369],[448,367],[452,367],[452,366],[454,366],[457,363],[460,362],[467,362],[468,361],[476.0,362.0]]],[180,204,[[427.0,368.0],[427,372],[425,373],[423,376],[419,378],[414,387],[410,388],[408,391],[408,396],[414,406],[418,406],[419,408],[421,407],[428,407],[429.0,413.0]]],[181,363,[[333.0,352.0],[333,354],[331,357],[331,359],[333.0,361.0]]],[181,390,[[333.0,352.0],[333,351],[327,351],[322,348],[312.0,346.0]]],[181,358,[[333.0,352.0],[337.0,352.0]]],[182,298,[[1072.0,433.0],[1068,435],[1068,434],[1065,432],[1065,431],[1068,431],[1068,430],[1072.0,431.0]]],[182,310,[[1072.0,433.0],[1073,434],[1076,434],[1076,433],[1077,433],[1077,430],[1076.0,430.0]]],[183,370,[[458.0,253.0],[453,255],[453,256],[451,256],[451,257],[448,258],[448,259],[446,259],[446,260],[438,261],[431,255],[430,250],[427,246],[420,245],[419,243],[410,243],[408,242],[406,239],[406,237],[405,237],[404,231],[401,229],[401,228],[398,227],[397,225],[395,225],[390,219],[390,211],[391,209],[392,209],[392,205],[391,205],[388,200],[372,192],[366,192],[363,190],[356,190],[352,188],[350,185],[348,185],[347,183],[337,182],[331,177],[330,172],[329,170],[328,170],[328,168],[326,164],[325,164],[325,162],[324,162],[320,157],[320,154],[319,154],[319,152],[318,152],[318,147],[314,140],[314.0,137.0]]],[184,472,[[1030.0,496.0],[1030,501],[1031,503],[1035,506],[1035,508],[1041.0,517.0]]],[184,436,[[1030.0,496.0],[1032,495],[1033,493],[1033,487],[1036,482],[1036,477],[1037,476],[1037,475],[1036,475],[1036,469],[1034,468],[1035,461],[1036,459],[1039,458],[1043,453],[1048,451],[1049,445],[1047,443],[1047,439],[1050.0,438.0]]],[184,267,[[1030.0,496.0],[1020,496],[1019,495],[1013,495],[1012.0,494.0]]],[185,206,[[97.0,355.0],[102.0,358.0]]],[185,337,[[97.0,355.0],[92,356],[92,355],[90,354],[82,354],[79,350],[77.0,350.0]]],[186,261,[[1068.0,319.0],[1062,319],[1062,320],[1059,321],[1059,322],[1057,322],[1057,323],[1050.0,322.0]]],[187,406,[[248.0,534.0],[248,535],[246,536],[241,536],[240,538],[236,539],[233,542],[230,550],[226,553],[222,562],[221,570],[218,577],[218.0,580.0]]],[187,220,[[248.0,534.0],[248,528],[246,523],[246,518],[243,516],[240,516],[240,511],[239.0,509.0]]],[187,462,[[248.0,534.0],[255,533],[255,532],[258,530],[263,529],[269,525],[272,526],[280,526],[283,525],[283,524],[287,521],[288,522],[308,521],[311,525],[322,525],[326,522],[326,521],[330,519],[330,518],[336.0,518.0]]],[188,408,[[916.0,96.0],[918,96],[920,93],[932,93],[939,91],[942,89],[948,89],[948,90],[951,91],[951,92],[954,93],[954,94],[956,94],[956,95],[959,96],[959,97],[963,100],[965,100],[968,102],[969,101],[973,101],[973,102],[977,105],[977,114],[976,116],[974,117],[974,120],[975,120],[976,126],[977,126],[977,131],[978,133],[983,137],[985.0,143.0]]],[188,250,[[916.0,96.0],[916,105],[917,105],[918,108],[919,108],[922,113],[920,122],[919,122],[919,128],[920,128],[920,130],[921,130],[921,132],[922,132],[922,136],[923,137],[922,138],[922,141],[921,141],[920,143],[918,144],[913.0,144.0]]],[188,211,[[916.0,96.0],[914,95],[911,91],[904,91],[901,89],[889,87],[882,81],[873,79],[873,78],[869,78],[869,77],[865,76],[865,75],[862,74],[862,73],[858,72],[858,71],[852,68],[843,68],[837,71],[837,72],[835,72],[835,73],[830,76],[829,78],[825,80],[824,82],[822,82],[819,84],[811,83],[808,82],[807,80],[803,79],[800,75],[800,68],[797,66],[797,65],[793,64],[787,57],[784,56],[784,55],[777,50],[776,48],[773,47],[770,44],[757,44],[757,42],[756,42],[755,40],[755,35],[754,33],[758,31],[759,29],[762,28],[762,27],[765,26],[768,24],[768,23],[782,21],[782,20],[785,20],[785,19],[791,17],[799,18],[804,16],[808,16],[810,14],[820,14],[820,15],[821,15],[824,19],[827,20],[828,22],[835,25],[841.0,25.0]]],[189,327,[[998.0,409.0],[1000,409],[1001,411],[1002,411],[1001,416],[999,417],[999.0,418.0]]],[189,327,[[998.0,409.0],[998,411],[997,411],[996,413],[996,416],[999.0,418.0]]],[190,261,[[1034.0,321.0],[1036,321],[1036,322],[1040,324],[1048,324],[1050,323],[1050.0,322.0]]],[191,396,[[993.0,302.0],[994.0,296.0]]],[191,475,[[993.0,302.0],[990.0,302.0]]],[191,242,[[993.0,302.0],[996,307],[1003,304],[1011.0,305.0]]],[194,283,[[566.0,368.0],[566,370],[552,370],[547,368],[547,367],[543,364],[537,354],[531,351],[531,350],[527,349],[525.0,345.0]]],[194,312,[[566.0,368.0],[568,367],[575,367],[575.0,366.0]]],[195,225,[[970.0,349.0],[969,356],[964,360],[960.0,360.0]]],[195,345,[[970.0,349.0],[972,349],[978,353],[981.0,353.0]]],[196,368,[[1014.7,301.7],[1018,297],[1018,295],[1020,294],[1024,294],[1025,297],[1027,297],[1027,298],[1029,299],[1032.0,299.0]]],[196,346,[[1014.7,301.7],[1018,304],[1019.0,310.0]]],[196,242,[[1014.7,301.7],[1011.0,305.0]]],[197,350,[[604.0,432.0],[605,430],[608,430],[608,426],[612,421],[614,421],[614,418],[619,418],[624,415],[627,415],[629.0,417.0]]],[198,431,[[944.0,284.0],[943,282],[944,280],[943,276],[939,274],[933.0,274.0]]],[199,430,[[773.0,449.0],[773,448],[777,446],[780.0,446.0]]],[200,316,[[571.0,478.0],[575,477],[575,476],[581.0,476.0]]],[201,427,[[905.0,433.0],[902,430],[895,431],[892.0,427.0]]],[202,210,[[78.0,576.0],[84,575],[84,574],[86,573],[91,566],[93.0,560.0]]],[203,212,[[162.0,216.0],[159,216],[158,215],[157,216],[151,216],[151,217],[149,217],[146,222],[143,224],[139,229],[137,229],[127,241],[123,243],[117,244],[109,249],[106,249],[105,250],[93,250],[88,248],[80,248],[78,249],[78,250],[73,254],[73,257],[75,259],[77,264],[76,266],[75,266],[74,277],[70,277],[70,278],[67,280],[66,283],[65,283],[64,285],[62,285],[57.0,291.0]]],[203,383,[[162.0,216.0],[162,222],[163,222],[162,237],[163,237],[163,242],[170,247],[171,252],[172,252],[173,254],[183,258],[187,258],[190,257],[190,256],[214,251],[220,255],[229,256],[231,257],[233,259],[233,261],[234,261],[234,268],[236,275],[243,282],[253,283],[261,287],[266,287],[268.0,290.0]]],[203,371,[[162.0,216.0],[163,214],[168,213],[170,209],[166.0,195.0]]],[204,334,[[429.0,413.0],[431,414],[458,414],[462,411],[469,408],[469,407],[477,400],[477,398],[479,397],[482,393],[484,393],[484,392],[487.0,391.0]]],[205,432,[[1117.0,405.0],[1119,399],[1119,396],[1118,395],[1119,390],[1123,384],[1123,381],[1126.0,379.0]]],[205,339,[[1117.0,405.0],[1110,405],[1109,404],[1108,405],[1104,405],[1094,396],[1094,393],[1092,392],[1089,387],[1083.0,388.0]]],[205,305,[[1117.0,405.0],[1117.0,411.0]]],[206,303,[[102.0,358.0],[102,362],[101,362],[99,374],[93,379],[88,386],[82.0,388.0]]],[207,218,[[1062.0,354.0],[1047.0,353.0]]],[208,441,[[322.0,463.0],[323,457],[325,454],[324.0,451.0]]],[209,366,[[212.0,461.0],[208,460],[206.0,455.0]]],[209,294,[[212.0,461.0],[212,463],[215,465],[215,466],[222,467],[224.0,471.0]]],[210,438,[[93.0,560.0],[92,559],[93,557],[93.0,545.0]]],[210,406,[[93.0,560.0],[111,557],[117,547],[122,545],[128,545],[128,546],[134,548],[136,550],[144,549],[149,555],[153,557],[157,557],[158,559],[170,563],[171,565],[179,571],[180,573],[184,574],[184,575],[190,577],[194,577],[195,578],[207,578],[211,580],[218.0,580.0]]],[212,337,[[57.0,291.0],[57,294],[56,296],[55,296],[54,302],[58,306],[60,306],[61,309],[61,317],[64,321],[74,328],[76,331],[75,337],[77,343],[77.0,350.0]]],[213,285,[[639.0,452.0],[640,455],[644.0,455.0]]],[213,460,[[639.0,452.0],[642,448],[645.0,449.0]]],[214,442,[[934.0,303.0],[933,303],[933,300],[931.0,297.0]]],[214,395,[[934.0,303.0],[939,301],[941,299],[941.0,297.0]]],[214,451,[[934.0,303.0],[933,309],[928.0,312.0]]],[216,325,[[773.0,430.0],[775,433],[778,435],[781,435],[784.0,439.0]]],[216,367,[[773.0,430.0],[769,430],[768.0,428.0]]],[217,262,[[478.7,358.7],[482,362],[482.0,366.0]]],[217,222,[[478.7,358.7],[476.0,362.0]]],[218,346,[[1047.0,353.0],[1045,344],[1043,343],[1043,342],[1038,342],[1038,341],[1034,340],[1031,337],[1031,332],[1028,330],[1027,322],[1023,321],[1023,320],[1020,318],[1019,316],[1019.0,310.0]]],[219,422,[[340.0,282.0],[329,282],[327,277],[321,277],[320,276],[312,277],[306,280],[305,279],[289,280],[288,277],[283.0,277.0]]],[221,328,[[68.0,423.0],[68,428],[66,430],[63,430],[63,431],[57.0,433.0]]],[221,416,[[68.0,423.0],[69,420],[71,419],[75,412],[75,406],[80,403],[81.0,401.0]]],[221,328,[[68.0,423.0],[64,422],[64,421],[60,418],[57,419],[57,420],[55,421],[55,424],[54,425],[57.0,433.0]]],[222,262,[[476.0,362.0],[479,366],[482.0,366.0]]],[223,335,[[758.0,88.0],[759,97],[761,100],[763,100],[763,101],[767,103],[772,109],[771,125],[770,125],[770,128],[767,130],[767,133],[764,139],[764.0,147.0]]],[227,474,[[1248.0,381.0],[1257,378],[1257.0,374.0]]],[227,321,[[1248.0,381.0],[1245,381],[1245,380],[1244,380],[1244,376],[1241,372],[1236,372],[1235,373],[1234,372],[1222,372],[1220.0,373.0]]],[228,461,[[925.0,284.0],[926,284],[927,281],[928,281],[929.0,277.0]]],[229,385,[[723.0,469.0],[722,484],[719,492],[719,515],[722,519],[722,524],[724,525],[724,528],[726,530],[727,540],[729,543],[730,548],[731,548],[732,550],[737,551],[741,555],[746,557],[746,562],[745,562],[744,564],[744,571],[742,574],[742,576],[738.0,576.0]]],[229,260,[[723.0,469.0],[721,463],[718,462],[706,462],[705,461],[694,460],[694,459],[691,457],[690,453],[688.0,451.0]]],[230,434,[[1164.0,373.0],[1171,374],[1171,375],[1174.0,377.0]]],[231,446,[[639.0,316.0],[638,320],[637,320],[637.0,324.0]]],[231,329,[[639.0,316.0],[638,312],[637,312],[636,310],[633.0,310.0]]],[231,379,[[639.0,316.0],[648,313],[654,316],[654,317],[658,320],[659,324],[670.0,324.0]]],[233,253,[[522.0,460.0],[530,460],[531,461],[532,460],[536,460],[536,461],[541,461],[546,463],[554,462],[555,463],[555.0,466.0]]],[233,382,[[522.0,460.0],[522,456],[520,455],[521.0,449.0]]],[234,349,[[336.0,572.0],[340,572],[342,570],[344,570],[347,568],[350,568],[351.0,565.0]]],[234,297,[[336.0,572.0],[335,571],[329.0,571.0]]],[235,386,[[50.0,481.0],[50,484],[43.0,483.0]]],[236,405,[[897.0,205.0],[893,203],[889,204],[889,201],[886,197],[881,192],[878.0,192.0]]],[236,250,[[897.0,205.0],[899,203],[906,201],[910,192],[907,186],[906,186],[903,181],[902,181],[901,178],[900,178],[900,170],[901,169],[901,166],[902,166],[904,162],[906,161],[907,150],[908,148],[913.0,144.0]]],[237,400,[[1130.0,252.0],[1130,260],[1125,266],[1122,266],[1121,267],[1120,266],[1112,266],[1112,267],[1110,268],[1106,268],[1106,269],[1101,272],[1099,276],[1087,277],[1083,275],[1081,272],[1075,272],[1073,273],[1070,271],[1068.0,271.0]]],[239,264,[[814.0,249.0],[818.0,249.0]]],[240,339,[[1080.0,405.0],[1082,402],[1082,398],[1083,397],[1083.0,388.0]]],[240,278,[[1080.0,405.0],[1070,405],[1067,404],[1067,403],[1065,403],[1064.0,401.0]]],[241,474,[[1218.0,336.0],[1220,337],[1221,345],[1224,346],[1226,350],[1229,352],[1229,354],[1230,354],[1233,361],[1236,363],[1236,364],[1238,364],[1241,366],[1252,366],[1252,367],[1256,369],[1257.0,374.0]]],[242,346,[[1011.0,305.0],[1014,309],[1019.0,310.0]]],[245,458,[[697.0,287.0],[696,287],[695,285],[691,284],[690,285],[686,285],[685,288],[683.0,288.0]]],[249,268,[[328.0,412.0],[331,412],[333,414],[339,416],[340,418],[342,418],[343,420],[346,420],[347,421],[360,421],[361,422],[372,424],[372,425],[375,425],[378,426],[378,427],[381,427],[385.0,429.0]]],[249,306,[[328.0,412.0],[328,409],[325.0,408.0]]],[249,399,[[328.0,412.0],[325,412],[323.0,410.0]]],[250,335,[[913.0,144.0],[912,140],[911,140],[907,135],[901,135],[899,136],[897,139],[894,140],[894,141],[887,143],[883,143],[879,141],[879,140],[872,140],[871,141],[866,140],[866,139],[858,135],[858,134],[854,132],[851,132],[845,135],[840,140],[841,146],[839,151],[837,154],[836,154],[836,157],[837,158],[836,159],[836,174],[835,177],[828,179],[826,182],[823,184],[819,184],[818,185],[808,183],[807,182],[798,181],[792,179],[789,176],[785,175],[783,172],[783,168],[780,161],[770,155],[770,154],[768,153],[766,148],[764.0,147.0]]],[251,331,[[710.0,374.0],[712,377],[712,387],[713,387],[713,392],[714,393],[713,396],[711,397],[711,401],[718,406],[718.0,414.0]]],[251,276,[[710.0,374.0],[712,366],[713,366],[714.0,363.0]]],[253,330,[[555.0,466.0],[558,466],[559,467],[561,466],[564.0,461.0]]],[253,288,[[555.0,466.0],[553,467],[552.0,470.0]]],[254,378,[[613.0,358.0],[612,361],[606,362],[606.0,368.0]]],[259,279,[[1138.0,494.0],[1134,496],[1127,496],[1122,498],[1113,498],[1111,499],[1111,500],[1109,501],[1109,504],[1106,504],[1104,505],[1104,506],[1101,506],[1095,510],[1093,513],[1092,518],[1091,518],[1090,520],[1090,522],[1089,522],[1086.0,526.0]]],[259,389,[[1138.0,494.0],[1137,490],[1134,488],[1134,486],[1130.0,482.0]]],[260,319,[[688.0,451.0],[681.0,450.0]]],[260,459,[[688.0,451.0],[689,449],[691,449],[699,445],[700,443],[703,441],[709,441],[715,439],[721,436],[721,435],[724,433],[739,432],[740.0,431.0]]],[261,324,[[1050.0,322.0],[1048,318],[1048,313],[1049,311],[1051.0,310.0]]],[263,438,[[160.0,477.0],[151,476],[151,475],[145,475],[140,479],[139,479],[139,478],[135,478],[133,481],[131,482],[131,485],[130,485],[128,488],[126,488],[126,489],[123,490],[116,488],[112,491],[109,495],[106,496],[105,500],[104,500],[102,503],[103,509],[101,512],[100,512],[100,514],[99,514],[91,523],[91,529],[94,535],[94,544],[93.0,545.0]]],[264,381,[[818.0,249.0],[818,247],[822,247],[821.0,252.0]]],[265,297,[[315.0,568.0],[316,566],[319,566],[319,565],[321,564],[323,565],[323,566],[327,567],[329,569],[329.0,571.0]]],[266,414,[[930.0,432.0],[929,434],[930,437],[939,436],[940.0,433.0]]],[269,461,[[921.0,269.0],[922,274],[929.0,277.0]]],[269,431,[[921.0,269.0],[933,266],[933.0,274.0]]],[269,453,[[921.0,269.0],[917,267],[914,267],[914,266],[910,266],[904,264],[903,262],[892.0,263.0]]],[271,433,[[591.0,302.0],[591,299],[592,299],[595,294],[598,292],[598,288],[599,288],[598,282],[597,280],[595,279],[595,277],[593,276],[591.0,272.0]]],[271,402,[[591.0,302.0],[584,302],[583,303],[571,302],[571,303],[569,303],[569,304],[557,304],[556,305],[553,305],[551,304],[551,303],[542,303],[539,302],[536,298],[536.0,289.0]]],[273,409,[[783.0,463.0],[783,462],[786,461],[786,460],[789,458],[794,458],[794.0,457.0]]],[274,391,[[1098.0,427.0],[1093,427],[1090,425],[1086.0,426.0]]],[275,466,[[1164.0,384.0],[1168.0,384.0]]],[275,326,[[1164.0,384.0],[1162,379],[1163,379],[1164,377],[1166,377],[1169.0,379.0]]],[276,354,[[714.0,363.0],[715,362],[718,362],[718,361],[720,360],[720.0,353.0]]],[280,455,[[919.0,292.0],[916,292],[916,293],[915,293],[915,303],[920.0,304.0]]],[282,395,[[937.0,292.0],[938,295],[941.0,297.0]]],[284,463,[[991.0,449.0],[998,448],[996,441],[1000,438],[1000,436],[999,436],[998,434],[996,434],[996.0,431.0]]],[285,460,[[644.0,455.0],[645.0,449.0]]],[286,370,[[231.0,205.0],[231,204],[232,204],[232,194],[233,191],[238,186],[243,183],[243,182],[251,175],[252,172],[253,172],[255,169],[255,164],[256,163],[255,155],[244,145],[244,139],[248,134],[270,132],[278,125],[279,126],[286,126],[286,127],[298,131],[303,131],[303,132],[307,133],[307,134],[311,137],[314.0,137.0]]],[286,371,[[231.0,205.0],[227,205],[224,203],[224,202],[222,202],[222,201],[218,201],[218,200],[214,197],[213,190],[202,182],[199,182],[190,186],[189,188],[182,193],[166.0,195.0]]],[286,429,[[231.0,205.0],[231,208],[236,215],[241,217],[251.0,218.0]]],[287,465,[[1067.0,583.0],[1068,582],[1070,583],[1074,581],[1072.0,574.0]]],[290,466,[[1176.0,383.0],[1176,385],[1174,386],[1169,386],[1168.0,384.0]]],[290,304,[[1176.0,383.0],[1176,381],[1175,379],[1174.0,379.0]]],[291,382,[[527.0,455.0],[528,454],[528,451],[525,449],[521.0,449.0]]],[292,302,[[1183.0,360.0],[1179,362],[1182.0,367.0]]],[293,425,[[891.0,456.0],[890,457],[887,456],[887,451],[886,449],[884,448],[884,439],[883,437],[882,437],[882,436],[877,436],[876.0,439.0]]],[295,402,[[552.0,287.0],[549,287],[546,289],[544,289],[544,290],[538,290],[536.0,289.0]]],[296,421,[[972.0,312.0],[967,315],[966,314],[963,314],[963,313],[960,311],[957,311],[955,312],[954,314],[952,314],[952,317],[954.0,319.0]]],[297,299,[[329.0,571.0],[325,576],[318,580],[316,580],[316,581],[311,581],[310,582],[303.0,583.0]]],[298,310,[[1072.0,431.0],[1076.0,430.0]]],[301,367,[[765.0,428.0],[768.0,428.0]]],[302,434,[[1182.0,367.0],[1182,370],[1174.0,377.0]]],[303,337,[[82.0,388.0],[81,388],[80,386],[80,380],[77,374],[74,370],[73,370],[73,365],[72,364],[72,360],[73,360],[74,357],[74,352],[77.0,350.0]]],[303,416,[[82.0,388.0],[81.0,401.0]]],[304,326,[[1174.0,379.0],[1169.0,379.0]]],[305,360,[[1117.0,411.0],[1125,409],[1131,416],[1137,418],[1139,420],[1150,419],[1150,420],[1156,421],[1156,423],[1158,424],[1159.0,428.0]]],[306,404,[[325.0,408.0],[325,404],[326,404],[326,401],[327,400],[327,392],[323,389],[323,387],[322,387],[321,385],[321.0,376.0]]],[306,399,[[325.0,408.0],[324,408],[323.0,410.0]]],[309,417,[[990.0,263.0],[987,263],[986,261],[982,259],[972,257],[965.0,254.0]]],[311,413,[[623.0,345.0],[628,342],[638.0,343.0]]],[313,316,[[589.0,464.0],[586,466],[586,468],[585,468],[584,472],[581,474],[581.0,476.0]]],[314,374,[[226.0,292.0],[227,293],[227,296],[233,303],[233,308],[228,311],[228,315],[227,315],[226,318],[226,322],[223,328],[219,329],[216.0,333.0]]],[315,426,[[789.0,306.0],[790,300],[792.0,297.0]]],[315,356,[[789.0,306.0],[797.0,306.0]]],[316,445,[[581.0,476.0],[582,476],[582,481],[581,481],[582.0,485.0]]],[318,341,[[167.0,495.0],[169,498],[173,497],[174,500],[177,500],[179,496],[181,496],[181,491],[177,488],[177,487],[180,485],[179.0,483.0]]],[320,342,[[1202.0,226.0],[1202,223],[1205,222],[1208,218],[1212,216],[1219.0,217.0]]],[322,453,[[900.0,254.0],[894,255],[892,258],[892.0,263.0]]],[326,466,[[1169.0,379.0],[1168.0,384.0]]],[328,386,[[57.0,433.0],[50,435],[46,439],[43,445],[43,452],[45,456],[45,459],[46,459],[48,462],[48,467],[49,468],[49,470],[48,470],[46,474],[45,474],[43.0,483.0]]],[330,448,[[564.0,461.0],[563,459],[562,459],[562,454],[566.0,452.0]]],[330,448,[[564.0,461.0],[566,460],[568,457],[568,454],[567,454],[566.0,452.0]]],[331,459,[[718.0,414.0],[722,414],[726,416],[726,417],[728,417],[728,418],[732,420],[732,421],[736,422],[736,424],[737,426],[739,427],[740.0,431.0]]],[333,400,[[1017.0,284.0],[1017,287],[1019,288],[1026,288],[1027,286],[1030,286],[1031,287],[1047,273],[1047,270],[1048,270],[1050,267],[1054,265],[1058,265],[1058,264],[1060,263],[1065,263],[1068,268],[1068.0,271.0]]],[334,382,[[487.0,391.0],[489,391],[490,393],[491,393],[491,395],[493,397],[495,403],[496,403],[497,405],[497,407],[498,407],[498,411],[499,411],[499,413],[500,413],[500,415],[501,417],[502,417],[504,423],[507,427],[508,427],[508,429],[511,430],[514,433],[518,447],[521.0,449.0]]],[336,373,[[335.0,296.0],[336,294],[346,295],[347,292],[350,292],[352,290],[357,288],[360,285],[373,281],[373,280],[378,280],[380,282],[382,282],[383,284],[388,285],[390,288],[390.0,291.0]]],[338,429,[[328.0,213.0],[323,213],[323,214],[320,215],[310,215],[308,214],[302,207],[297,205],[297,204],[292,203],[282,192],[272,192],[272,193],[270,193],[269,195],[264,198],[263,201],[262,201],[262,204],[261,204],[260,209],[259,209],[251.0,218.0]]],[342,423,[[1219.0,217.0],[1226,214],[1230,209],[1232,203],[1233,203],[1234,199],[1236,198],[1236,196],[1237,196],[1237,194],[1238,194],[1240,189],[1240,184],[1239,183],[1240,176],[1242,173],[1244,172],[1244,170],[1245,170],[1249,165],[1248,160],[1247,160],[1247,158],[1245,157],[1244,150],[1234.0,139.0]]],[343,441,[[332.0,445.0],[330,446],[328,449],[324.0,451.0]]],[344,378,[[634.0,379.0],[626,379],[624,381],[622,381],[620,379],[619,375],[617,375],[615,372],[613,372],[610,368],[606.0,368.0]]],[344,412,[[634.0,379.0],[635,381],[640,383],[646.0,381.0]]],[344,388,[[634.0,379.0],[635,378],[635,371],[638,365],[638,357],[639,356],[639,352],[638.0,351.0]]],[347,439,[[507.0,512.0],[503,511],[501,508],[501.0,506.0]]],[353,379,[[679.0,321.0],[679,322],[676,324],[670.0,324.0]]],[357,393,[[957.0,446.0],[956,446],[955,441],[951,438],[948,438],[948,437],[945,435],[945.0,433.0]]],[358,369,[[337.0,352.0],[341,347],[343.0,334.0]]],[359,372,[[858.0,273.0],[859,270],[869.0,269.0]]],[362,439,[[493.0,501.0],[492,504],[501.0,506.0]]],[363,404,[[333.0,361.0],[333,369],[330,371],[326,371],[323,375],[321.0,376.0]]],[366,471,[[206.0,455.0],[198.0,454.0]]],[370,401,[[314.0,137.0],[323,136],[325,135],[325,134],[327,134],[329,132],[331,124],[332,124],[335,120],[339,120],[343,123],[358,124],[361,126],[362,130],[365,131],[369,136],[374,137],[378,139],[378,140],[380,140],[380,141],[382,142],[382,144],[383,144],[383,147],[386.0,149.0]]],[374,390,[[216.0,333.0],[217,336],[218,336],[218,342],[225,351],[227,351],[233,354],[234,356],[240,359],[244,359],[245,360],[248,359],[253,354],[260,353],[262,350],[267,349],[273,342],[298,341],[298,342],[302,343],[302,344],[306,347],[312,347],[312.0,346.0]]],[376,404,[[311.0,372.0],[313,372],[313,373],[316,375],[321.0,376.0]]],[380,435,[[1030.0,423.0],[1032,427],[1037.0,430.0]]],[380,444,[[1030.0,423.0],[1029,423],[1027.0,419.0]]],[380,447,[[1030.0,423.0],[1034,422],[1036.0,419.0]]],[383,422,[[268.0,290.0],[274,288],[274,287],[281,282],[283,279],[283.0,277.0]]],[384,414,[[925.0,419.0],[931,421],[932,425],[939,430],[940.0,433.0]]],[386,438,[[43.0,483.0],[42,484],[43,492],[41,496],[42,498],[54,498],[55,503],[56,503],[55,513],[57,518],[58,518],[58,521],[66,525],[73,525],[75,526],[78,530],[78,533],[80,534],[80,537],[81,537],[82,539],[84,539],[87,544],[93.0,545.0]]],[387,428,[[699.0,232.0],[695,233],[692,236],[692.0,239.0]]],[387,407,[[699.0,232.0],[698.0,240.0]]],[388,413,[[638.0,351.0],[638.0,343.0]]],[392,454,[[964.0,338.0],[959,337],[959,338],[958,338],[958,341],[959,341],[960,343],[965,343],[965.0,342.0]]],[392,454,[[964.0,338.0],[965.0,342.0]]],[393,414,[[945.0,433.0],[940.0,433.0]]],[394,418,[[807.0,290.0],[807.0,293.0]]],[394,415,[[807.0,290.0],[801,290],[800,291],[795,291],[793.0,290.0]]],[396,475,[[994.0,296.0],[991,297],[990.0,302.0]]],[397,427,[[875.0,428.0],[877,427],[881,427],[882,428],[890,428],[892.0,427.0]]],[398,424,[[818.0,304.0],[822.0,304.0]]],[398,418,[[818.0,304.0],[815,301],[815,295],[813,293],[807.0,293.0]]],[401,410,[[386.0,149.0],[387,149],[388,147],[391,134],[392,134],[394,130],[395,130],[398,126],[400,126],[400,124],[402,123],[402,121],[403,121],[404,118],[405,118],[407,115],[407,109],[408,108],[408,105],[409,103],[410,103],[410,101],[413,97],[415,96],[419,89],[421.0,88.0]]],[407,428,[[698.0,240.0],[692.0,239.0]]],[408,423,[[985.0,143.0],[991,142],[991,141],[999,139],[999,138],[1008,137],[1014,140],[1017,144],[1029,144],[1033,142],[1034,140],[1041,136],[1041,135],[1043,134],[1049,134],[1049,135],[1050,135],[1054,140],[1057,141],[1057,142],[1066,144],[1077,135],[1081,127],[1082,127],[1082,125],[1083,125],[1085,122],[1090,121],[1090,120],[1096,118],[1105,120],[1105,121],[1107,121],[1113,124],[1117,130],[1127,136],[1133,136],[1133,135],[1138,131],[1141,131],[1142,130],[1149,131],[1149,132],[1157,134],[1160,133],[1164,129],[1165,121],[1170,118],[1174,113],[1181,115],[1182,117],[1188,121],[1189,127],[1187,132],[1182,139],[1182,143],[1185,146],[1197,147],[1198,146],[1201,146],[1201,145],[1210,145],[1215,142],[1231,141],[1234.0,139.0]]],[413,446,[[638.0,343.0],[638,342],[645,342],[647,340],[647,334],[643,329],[643,327],[641,326],[641,325],[637.0,324.0]]],[415,426,[[793.0,290.0],[792,291],[792.0,297.0]]],[418,420,[[807.0,293.0],[806,294],[806,300],[804.0,304.0]]],[422,429,[[283.0,277.0],[282,269],[280,267],[280,261],[277,258],[275,258],[275,257],[270,255],[268,252],[261,251],[251,242],[252,234],[253,234],[253,231],[254,230],[254,227],[252,221],[251,221],[251.0,218.0]]],[428,433,[[692.0,239.0],[684,242],[683,244],[681,244],[676,248],[665,248],[662,247],[662,246],[655,246],[650,248],[641,249],[637,247],[633,247],[633,248],[631,248],[631,249],[627,250],[627,251],[622,252],[622,253],[613,257],[613,258],[611,258],[611,261],[608,266],[606,266],[606,267],[601,269],[593,269],[592,272],[591.0,272.0]]],[431,461,[[933.0,274.0],[929.0,277.0]]],[436,447,[[1050.0,438.0],[1050,436],[1043,431],[1042,424],[1039,422],[1038,419],[1036.0,419.0]]],[439,440,[[501.0,506.0],[507,505],[510,500],[514,500],[514.0,503.0]]],[441,456,[[324.0,451.0],[321,451],[317,454],[317,456],[316,456],[315,459],[313,462],[312,462],[312,469],[315,473],[316,479],[319,480],[319,483],[325,484],[325,486],[328,486],[328,487],[330,487],[330,488],[333,489],[335,492],[335,494],[340,498],[339,500],[337.0,500.0]]],[442,455,[[931.0,297.0],[925,299],[924,301],[920.0,304.0]]],[444,447,[[1027.0,419.0],[1028,416],[1035,416],[1036.0,419.0]]],[444,449,[[1027.0,419.0],[1023,419],[1020,421],[1017,421],[1013,419],[1010.0,420.0]]],[451,455,[[928.0,312.0],[926,309],[922,307],[920.0,304.0]]],[452,473,[[362.0,476.0],[362,478],[363,478],[363,481],[362,482],[362,485],[363,486],[362.0,496.0]]],[470,474,[[1277.0,369.0],[1276,370],[1272,370],[1269,372],[1257.0,374.0]]],[450,200,[[567.0,482.0],[571.0,478.0]]],[44,98,[[624.0,396.0],[618.0,398.0]]],[114,299,[[295.0,583.0],[303.0,583.0]]],[472,148,[[1041.0,517.0],[1050.0,518.0]]],[64,456,[[327.0,503.0],[337.0,500.0]]],[397,425,[[875.0,428.0],[876.0,439.0]]],[48,341,[[169.0,473.0],[179.0,483.0]]],[44,419,[[624.0,396.0],[640.0,396.0]]],[257,92,[[794.0,322.0],[805.0,336.0]]],[40,279,[[1078.0,542.0],[1086.0,526.0]]],[346,190,[[1019.0,310.0],[1034.0,321.0]]],[475,296,[[990.0,302.0],[972.0,312.0]]],[421,392,[[954.0,319.0],[964.0,338.0]]],[15,100,[[380.0,479.0],[401.0,473.0]]],[14,123,[[451.0,507.0],[450.0,521.0]]],[111,362,[[489.0,459.0],[493.0,501.0]]]]};
function create(seed=61){
 const n=(x,z,size,k=0)=>noise(x,z,size,seed+k);
 function biomeMix(x,z){const v=(z+9000)/D+(n(x,z,4600,7)-.5)*.12;let snow=1-step(.15,.26,v),alp=step(.11,.23,v)*(1-step(.26,.38,v)),forest=step(.22,.37,v)*(1-step(.52,.68,v)),des=step(.62,.80,v),canyon=des*step(.45,.72,(x+16000)/W+(n(x,z,4000,11)-.5)*.2),meadow=step(.35,.50,v)*(1-step(.63,.75,v));forest*=.45+.75*n(x,z,2200,12);meadow*=1.1-.45*n(x,z,2200,12);des-=canyon;const o={snow,alpine:alp,forest,meadow,desert:des,canyon};let sum=Object.values(o).reduce((a,b)=>a+b,0)||1;Object.keys(o).forEach(k=>o[k]/=sum);return o}
 function biomeAt(x,z){const m=biomeMix(x,z);return Object.keys(m).reduce((a,b)=>m[a]>=m[b]?a:b)}
 function regionAt(x,z){let r=regions[0],d=Infinity;for(const s of regions){let q=((x-s.x)/1.2)**2+(z-s.z)**2;if(q<d){r=s;d=q}}return r}
 // Shared road elevation field: broad slopes; all intersections sample exactly the same datum.
 function roadHeight(x,z){let north=step(1200,-7400,z),south=step(1900,8500,z),e=190+370*north+115*south;return e+175*n(x,z,4400,1)+90*n(x,z,3400,2)+38*n(x,z,1600,3)+13*n(x,z,850,4)+180*north*n(x,z,6200,25)}
 function natural(x,z){let m=biomeMix(x,z),b=roadHeight(x,z);const ridge=1-Math.abs(2*n(x,z,2350,17)-1),crags=1-Math.abs(2*n(x,z,750,23)-1),mountain=170*ridge**2+350*n(x,z,3100,24)**2+75*crags**3+18*(n(x,z,125,96)-.5)+6*(n(x,z,48,95)-.5);let alpine=(m.snow+m.alpine)*mountain;let hills=(m.forest+m.meadow)*(72*(n(x,z,1450,9)-.5)+20*(n(x,z,420,19)-.5));let dune=m.desert*(38*Math.sin(x/245+z/490+6*n(x,z,1200,32))+18*Math.sin(x/117-z/355));let canyon=m.canyon*(190*step(.29,.70,n(x,z,2000,38))+56*crags);return b+alpine+hills+dune+canyon+9*(n(x,z,230,48)-.5)}
 const lakes=lakeData.map(([name,u,v,rx,rz,rotation])=>{let x=(u-.5)*W,z=(v-.5)*D;return {name,x,z,rx,rz,rotation,level:roadHeight(x,z)-8}});
 function lakeAt(x,z){let best=null,q=Infinity;for(const lake of lakes){let c=Math.cos(lake.rotation),s=Math.sin(lake.rotation),dx=x-lake.x,dz=z-lake.z,d=Math.hypot((dx*c+dz*s)/lake.rx,(dz*c-dx*s)/lake.rz);d*=1+(n(x,z,205,119)-.5)*.13+(n(x,z,72,120)-.5)*.05;if(d<q){q=d;best=lake}}return {lake:best,d:q,water:q<.96,shore:q>=.96&&q<1.2}}
 function rawHeight(x,z){let h=natural(x,z),l=lakeAt(x,z);let reach=Math.max(.32,Math.min(1000,Math.abs(h-l.lake.level)*3.8)/Math.min(l.lake.rx,l.lake.rz));if(l.d<.96+reach)h=lerp(l.lake.level-(l.water?.28:0),h,step(.96,.96+reach,l.d));return h}
 const nodes=roadData.nodes.map(([u,v],id)=>{let x=(u/1280-.5)*W,z=(v/720-.5)*D;return {id,x,z,y:roadHeight(x,z),region:regionAt(x,z).id,links:[]}})
 function curve(points){const result=[];for(let i=0;i<points.length-1;i++){let a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];let len=Math.hypot(c.x-b.x,c.z-b.z),cnt=Math.max(1,Math.ceil(len/16));for(let k=0;k<cnt;k++){let t=k/cnt,t2=t*t,t3=t2*t;const f=(p,q,r,s)=>.5*((2*q)+(-p+r)*t+(2*p-5*q+4*r-s)*t2+(-p+3*q-3*r+s)*t3);result.push({x:f(a.x,b.x,c.x,d.x),z:f(a.z,b.z,c.z,d.z)})}}result.push({...points[points.length-1]});return result}
 const edges=roadData.edges.map(([a,b,p],id)=>{let pts=curve(p.map(([u,v])=>({x:(u/1280-.5)*W,z:(v/720-.5)*D})));let middle=pts[pts.length>>1],biome=biomeAt(middle.x,middle.z),major=hash(id,12,seed)>.38,surface=biome==='snow'?'snow':biome==='desert'?(major?'tarmac':'sand'):biome==='canyon'?(major?'tarmac':'gravel'):major?'tarmac':'gravel',width=major?11:7.2;let length=0;pts.forEach((v,i)=>{if(i)length+=Math.hypot(v.x-pts[i-1].x,v.z-pts[i-1].z);v.y=roadHeight(v.x,v.z);v.distance=length});nodes[a].links.push(id);nodes[b].links.push(id);return {id,a,b,major,surface,width,points:pts,length}})
 const cell=128,grid=new Map(),segs=[];function key(i,j){return i+','+j}
 for(const edge of edges)for(let i=1;i<edge.points.length;i++){const a=edge.points[i-1],b=edge.points[i],dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz;if(len2<1e-8)continue;const s={id:segs.length,a,b,edge,len2,dx,dz};segs.push(s);for(let j=Math.floor(Math.min(a.z,b.z)/cell);j<=Math.floor(Math.max(a.z,b.z)/cell);j++)for(let k=Math.floor(Math.min(a.x,b.x)/cell);k<=Math.floor(Math.max(a.x,b.x)/cell);k++){let g=key(k,j);if(!grid.has(g))grid.set(g,[]);grid.get(g).push(s)}}
 function querySegments(minX,minZ,maxX,maxZ){let arr=[],seen=new Set();for(let j=Math.floor(minZ/cell);j<=Math.floor(maxZ/cell);j++)for(let i=Math.floor(minX/cell);i<=Math.floor(maxX/cell);i++){for(const s of grid.get(key(i,j))||[]){if(seen.has(s.id))continue;seen.add(s.id);if(Math.max(s.a.x,s.b.x)>=minX&&Math.min(s.a.x,s.b.x)<=maxX&&Math.max(s.a.z,s.b.z)>=minZ&&Math.min(s.a.z,s.b.z)<=maxZ)arr.push(s)}}return arr}
 function nearestRoad(x,z,maxDistance=Infinity){let radius=Math.min(maxDistance,128),best=null,bd=maxDistance*maxDistance;while(radius<=65536){for(const s of querySegments(x-radius,z-radius,x+radius,z+radius)){let t=clamp(((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/s.len2,0,1),px=lerp(s.a.x,s.b.x,t),pz=lerp(s.a.z,s.b.z,t),d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;best={x:px,z:pz,y:lerp(s.a.y,s.b.y,t),distance:Math.sqrt(d),heading:Math.atan2(s.dx,s.dz),width:s.edge.width,surface:s.edge.surface,edgeId:s.edge.id,edge:s.edge,t,grade:(s.b.y-s.a.y)/Math.sqrt(s.len2)}}}if(best&&best.distance<=radius||radius>=maxDistance)break;radius=Math.min(radius*2,maxDistance)}return best}
 function terrainHeight(x,z,r=undefined,h=undefined){if(h===undefined)h=rawHeight(x,z);let rh=roadHeight(x,z),reach=80+Math.min(1250,Math.abs(h-rh)*3.8);if(r===undefined)r=nearestRoad(x,z,reach+6);if(!r)return h;return lerp(lerp(r.y,rh,step(1,8,r.distance)),h,step(r.width*.5,r.width*.5+reach,r.distance))}
 function sample(x,z){let r=nearestRoad(x,z,65),h=terrainHeight(x,z),biome=biomeAt(x,z),region=regionAt(x,z),lake=lakeAt(x,z),onRoad=!!r&&r.distance<=r.width*.5,water=lake.water&&!onRoad,surface=onRoad?r.surface:water?'water':biome==='snow'?'snow':biome==='desert'?'sand':biome==='canyon'?'gravel':biome==='forest'?'dirt':'grass';return {height:h,y:h,surface,region:region.name,regionId:region.id,biome,road:r,onRoad,water,waterLevel:lake.lake.level,grade:r?r.grade:0,grip:SURFACES[surface].grip}}
 const settlements=settlementData.map(([name,u,v,biome],id)=>({id,name,x:(u-.5)*W,z:(v-.5)*D,biome,radius:240+hash(id,32,seed)*190}));
 function mapToWorld(u,v){return {x:B.minX+clamp(u,0,1)*W,z:B.minZ+clamp(v,0,1)*D}}
 function worldToMap(x,z){return {u:(x-B.minX)/W,v:(z-B.minZ)/D,x:(x-B.minX)/W,y:(z-B.minZ)/D}}
 function spawn(x,z){x=clamp(x,B.minX,B.maxX);z=clamp(z,B.minZ,B.maxZ);const r=nearestRoad(x,z);return {x,z,y:terrainHeight(x,z),heading:r?r.heading:0,road:r,region:regionAt(x,z)}}
 function spawnFromMap(u,v){let p=mapToWorld(u,v);return spawn(p.x,p.z)}
 return {seed,width:W,depth:D,bounds:B,nodes,edges,regions,settlements,lakes,surfaceInfo:SURFACES,regionAt,biomeAt,biomeMix,lakeAt,rawHeight,roadHeight,terrainHeight,sample,nearestRoad,querySegments,queryRoads:(a,b,c,d)=>Array.from(new Set(querySegments(a,b,c,d).map(s=>s.edge))),spawn,spawnFromMap,mapToWorld,worldToMap}
}
const palette={snow:[217,226,226],alpine:[130,143,136],forest:[46,81,49],meadow:[127,154,77],desert:[205,162,92],canyon:[169,100,65]};
function terrainColor(world,x,z){let m=world.biomeMix(x,z),h=world.rawHeight(x,z),nx=world.rawHeight(x+50,z)-h,nz=world.rawHeight(x,z+50)-h,shade=clamp(1+(nx+nz)/210,.55,1.3),c=[0,0,0];for(const k in m)for(let i=0;i<3;i++)c[i]+=m[k]*palette[k][i];let lake=world.lakeAt(x,z);if(lake.water){let a=step(.60,.97,lake.d);return [Math.round(39+31*a),Math.round(75+44*a),Math.round(92+32*a)]}let seed=world.seed,grain=(noise(x,z,61,seed+201)-.5)*.16+(noise(x,z,24,seed+202)-.5)*.12,wood=(noise(x,z,350,seed+204)-.5)*m.forest*.42,field=(noise(x,z,140,seed+207)-.5)*m.meadow*.20,stone=(noise(x,z,125,seed+208)-.5)*(m.snow+m.alpine+m.canyon)*.18,rock=m.snow*step(.53,.80,noise(x,z,210,seed+212))*step(.06,.21,Math.hypot(nx,nz)/50);if(rock>0){c=c.map((v,i)=>lerp(v,[61,68,72][i],rock*.88))}return c.map(v=>clamp(Math.round(v*(shade+grain+wood+field+stone)),0,255))}
function loadMapTerrain(url='assets/world/map-terrain-61.webp'){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url})}
function drawMap(canvas,world,{terrainImage=null,selected=null}={}){const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;const p=(x,z)=>[(x+16000)/32000*w,(z+9000)/18000*h];if(terrainImage)ctx.drawImage(terrainImage,0,0,w,h);else {ctx.fillStyle='#41584a';ctx.fillRect(0,0,w,h);for(let yy=0;yy<h;yy+=8)for(let xx=0;xx<w;xx+=8){let c=terrainColor(world,xx/w*W-16000,yy/h*D-9000);ctx.fillStyle='rgb('+c.join(',')+')';ctx.fillRect(xx,yy,8,8)}}ctx.lineJoin='round';ctx.lineCap='round';for(const edge of world.edges){ctx.beginPath();edge.points.forEach((v,i)=>{let a=p(v.x,v.z);if(i)ctx.lineTo(...a);else ctx.moveTo(...a)});ctx.lineWidth=edge.major?2:1;ctx.strokeStyle=edge.major?'#ffcd47':'#d8b64e';ctx.stroke()}ctx.font='600 '+Math.max(11,w/100)+'px sans-serif';ctx.textAlign='center';for(const r of world.regions){let a=p(r.x,r.z);ctx.strokeStyle='#101f1b';ctx.lineWidth=3;ctx.strokeText(r.name,...a);ctx.fillStyle='#fff';ctx.fillText(r.name,...a)}if(selected){let a=p(selected.x,selected.z);ctx.fillStyle='#ff633a';ctx.beginPath();ctx.arc(...a,7,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}return canvas}
return {create,drawMap,loadMapTerrain,terrainColor,SURFACES};
});

var RallyWorldAssets=(()=>{
 'use strict';
 const layout='quad-f32le-XYZ-normal-UV-RGB-tag',pending=new Map();
 const assert=(v,m)=>{if(!v)throw Error('World assets: '+m)};
 function parse(buffer){
  const bytes=buffer instanceof Uint8Array?buffer:new Uint8Array(buffer);
  assert(bytes.length>16,'truncated pack');
  const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  assert(new TextDecoder().decode(bytes.subarray(0,8))==='FIRASSET','wrong magic');
  const h=d.getUint32(8,true),len=d.getUint32(12,true),start=16+h;
  assert(start+len===bytes.length,'pack size mismatch');
  const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(16,start)));
  assert(meta.schema===1&&meta.layout===layout,'unsupported layout');
  const out=Object.create(null);let previous=0;
  for(const [key,m] of Object.entries(meta.models)){
   assert(/^[a-z][a-z0-9_]+$/.test(key),'invalid model key');
   assert(m.byteOffset===previous&&m.byteLength===m.quads*192&&m.quads>0&&m.byteOffset+m.byteLength<=len,'geometry bounds');
   assert(Array.isArray(m.bounds)&&m.bounds.length===2&&m.bounds.every(a=>a.length===3&&a.every(Number.isFinite)),'invalid bounds');
   const vertices=new Float32Array(m.quads*48);
   for(let i=0;i<vertices.length;i++)vertices[i]=d.getFloat32(start+m.byteOffset+i*4,true);
   assert(vertices.every(Number.isFinite),'nonfinite vertex');
   out[key]=Object.freeze({vertices,quads:m.quads,bounds:m.bounds.map(Object.freeze)});
   previous+=m.byteLength;
  }
  assert(previous===len,'geometry trailing bytes');
  return Object.freeze(out);
 }
 async function load(url='assets/openworld/world-assets.json'){
  if(pending.has(url))return pending.get(url);
  const p=(async()=>{
   const resp=await fetch(url);assert(resp.ok,'manifest HTTP '+resp.status);const m=await resp.json();
   assert(m.schema===1&&m.layout===layout&&/^world-assets-[0-9a-f]{14}\.bin\.gz$/.test(m.pack),'unsupported manifest');
   const base=new URL(url,globalThis.location?.href||'http://localhost/');
   const response=await fetch(new URL(m.pack,base));assert(response.ok,'pack HTTP '+response.status);
   const blob=await response.arrayBuffer();assert(blob.byteLength===m.bytes,'compressed size');
   if(globalThis.crypto?.subtle){const hash=Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',blob)),a=>a.toString(16).padStart(2,'0')).join('');assert(hash===m.sha256,'SHA-256 mismatch')}
   assert(typeof DecompressionStream!=='undefined','gzip unavailable');
   const raw=await new Response(new Blob([blob]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   assert(raw.byteLength===m.rawBytes,'raw size mismatch');
   const dict=parse(raw);
   assert(Object.keys(dict).length===Object.keys(m.models).length&&Object.entries(m.models).every(([k,v])=>dict[k]?.quads===v.quads),'manifest model mismatch');
   return dict;
  })();pending.set(url,p);
  try{return await p}catch(e){pending.delete(url);throw e}
 }
 function transform(asset,x,y,z,heading=0,scale=1,tint=1){
  const src=asset.vertices,out=new Float32Array(src.length);
  const s=Array.isArray(scale)?scale:[scale,scale,scale];
  assert(s.every(a=>Number.isFinite(a)&&a>0),'invalid scale');
  const t=Array.isArray(tint)?tint:[tint,tint,tint],c=Math.cos(heading),r=Math.sin(heading);
  for(let i=0;i<src.length;i+=12){
   const px=src[i]*s[0],py=src[i+1]*s[1],nx=src[i+3]/s[0],ny=src[i+4]/s[1],nz=src[i+5]/s[2],n=Math.hypot(nx,ny,nz)||1;
   out[i]=x+px*c-py*r;out[i+1]=y+px*r+py*c;out[i+2]=z+src[i+2]*s[2];out[i+3]=(nx*c-ny*r)/n;out[i+4]=(nx*r+ny*c)/n;out[i+5]=nz/n;out[i+6]=src[i+6];out[i+7]=src[i+7];
   for(let j=0;j<3;j++)out[i+8+j]=Math.max(0,Math.min(1,src[i+8+j]*t[j]));out[i+11]=src[i+11];
  }return out;
 }
 return {parse,load,transform};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RallyWorldAssets;

/* Open-world car adapter. Rebase the existing 120Hz chassis solver on the
   car's freely integrated world pose rather than a fixed stage centerline. */
/* Spatial severe-weather system. A 310-second tornadic supercell and a 400-
 * second desert dust front can develop in their respective regions. Forces
 * derive from local relative airflow rather than proximity-only impulses. */
const RallyWorldExtreme=(()=>{
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
 function sample(elapsed,pos={}){
  const {x=0,z=0,world}=pos,b=world?.bounds||{minX:-16000,maxX:16000,minZ:-9000,maxZ:9000},depth=b.maxZ-b.minZ,width=b.maxX-b.minX,cycle=((elapsed%10800)+10800)%10800;
  const regions=Array.isArray(world?.regions)?world.regions:[],farmland=regions.find(r=>/farm|plain|field/i.test(r.name||r.id||'')),ax=Number(farmland?.x??farmland?.center?.[0]??0),az=Number(farmland?.z??farmland?.center?.[1]??b.minZ+depth*.47);
  const q=cycle-480,strength=smooth(0,42,q)*(1-smooth(268,310,q)),cx=ax-1540+10.1*q,cz=az-350+2.3*q+100*Math.sin(q*.037),base=world?.terrainHeight?.(cx,cz)||0,core=72+14*Math.sin(q*.038),height=850+95*Math.sin(q*.02),dx=x-cx,dz=z-cz,r=Math.hypot(dx,dz),local=strength*(1-smooth(200,880,r)),vr=r<core?r/core:Math.pow(core/Math.max(core,r),.76),influence=local;
  const tangent=64*vr*influence,inflow=21*vr*influence,ux=dx/Math.max(1,r),uz=dz/Math.max(1,r);
  const tornado={x:cx,z:cz,base,height,radius:core,strength,local,wind:[-uz*tangent-ux*inflow+8*local,ux*tangent-uz*inflow+1.8*local]};
  const sq=cycle-1010,sstrength=smooth(0,22,sq)*(1-smooth(355,400,sq)),nx=.985,nz=.17255,south=b.minZ+depth*.66,zfull=b.minZ+depth*.77,front=b.minX*.985+zfull*nz-1800+34*sq;
  const u=x*nx+z*nz-front,slocal=sstrength*smooth(south,zfull,z)*smooth(-4200,-1250,u)*(1-smooth(120,880,u));
  const sandstorm={front,nx,nz,strength:sstrength,local:slocal,base:world?.terrainHeight?.(x,zfull)||0,height:340,wind:[nx*29*slocal,nz*29*slocal]};
  const wind=[tornado.wind[0]+sandstorm.wind[0],tornado.wind[1]+sandstorm.wind[1]];
  return {tornado,sandstorm,wind,southBounds:[south,zfull,b.maxZ,b.maxZ+depth*.07],active:strength>.001||sstrength>.001};
 }
 function combineWeather(w,pos){let e=sample(w.elapsed,pos),t=e.tornado.local,d=e.sandstorm.local;w.extreme=e;if(t+d<=.001)return w;w.cover=Math.max(w.cover,t*.94,d*.86);w.fog=Math.max(w.fog,t*.42,d*.64);w.lamps=Math.max(w.lamps,t*.6,d*.86);w.rain*=1-d;w.snow*=1-d;w.ambient=w.ambient.map((v,i)=>v*(1-.48*t-.48*d)*mix(1,[1.12,.81,.52][i],d));w.key=w.key.map(v=>v*(1-.72*t-.80*d));w.air=w.air.map((v,i)=>mix(v,[.68,.47,.28][i]*Math.max(.16,w.daylight),d*.92));if(d>.06)w.label='Sandstorm';else if(t>.06)w.label='Tornado';return w;}
 function applyWind(car,dt){let w=car.c?.weather?.extreme?.wind;if(!w||Math.hypot(...w)<.001)return;const h=car.c.pose.heading+car.yaw,s=Math.sin(h),c=Math.cos(h),fw=w[0]*s+w[1]*c,side=w[0]*c-w[1]*s;const af=clamp((fw-car.vel)*Math.abs(fw-car.vel)*.00053,-3.2,3.2),as=clamp((side-car.side)*Math.abs(side-car.side)*.00105,-3.2,3.2),factor=car.airborne?1.8:1;car.vel+=af*dt*factor;car.side+=as*dt*factor;car.slip=clamp(car.slip+as*dt*.09*factor,-2.6,2.6);}
 const decl='uniform vec4 rwTornado,rwVortex,rwHaboob,rwSevere,rwSevereBounds;\n';
 function shade(kind,src,vertex=false,mobile=false){
  if(vertex||!src.includes('vec3 atmosphere(vec3 c')&&kind!=='Clouds')return src;
  const fx=`float exHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+31.32);return fract((p.x+p.y)*p.z);}
 float exNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(exHash(i),exHash(i+vec3(1,0,0)),f.x),mix(exHash(i+vec3(0,1,0)),exHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(exHash(i+vec3(0,0,1)),exHash(i+vec3(1,0,1)),f.x),mix(exHash(i+vec3(0,1,1)),exHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 vec2 exSlab(float o,float d,float lo,float hi){if(abs(d)<.00001)return o<lo||o>hi?vec2(1.,-1.):vec2(-100000.,100000.);vec2 q=(vec2(lo,hi)-o)/d;return vec2(min(q.x,q.y),max(q.x,q.y));}
 vec3 extremeAtmosphere(vec3 col,vec3 o,vec3 rd,float limit){
  if(rwTornado.w>.001){vec2 delta=o.xy-rwTornado.xy;float a=max(.000001,dot(rd.xy,rd.xy)),b=dot(delta,rd.xy),rad=rwVortex.y*4.5,c=dot(delta,delta)-rad*rad,h=b*b-a*c;vec2 slab=exSlab(o.z,rd.z,rwTornado.z-18.,rwTornado.z+rwVortex.x+70.);
  if(h>0.){float root=sqrt(h),lo=max(0.,max((-b-root)/a,slab.x)),hi=min(limit,min((-b+root)/a,slab.y));if(hi>lo){float step=(hi-lo)/float(${mobile?14:24});float T=1.;vec3 result=vec3(0.);
  for(int j=0;j<${mobile?14:24};j++){vec3 p=o+rd*(lo+(float(j)+.5)*step);float v=clamp((p.z-rwTornado.z)/rwVortex.x,0.,1.);vec2 off=p.xy-rwTornado.xy-vec2(125.*v*v,65.*v*v);float radius=rwVortex.y*(.47+1.85*v*v+1.2*exp(-v*14.));float angle=atan(off.y,off.x);float sw=sin(angle*4.-v*15.+rwSevere.x*2.1);float n=exNoise(vec3(off*.020,p.z*.014+rwSevere.x*.5));float shell=(1.-smoothstep(.57,1.16,length(off)/(radius*(.85+.18*sw+.24*n))))*smoothstep(0.,.035,v+.016)*(1.-smoothstep(.88,1.,v));float den=shell*(.45+.85*n)*rwTornado.w;float opacity=1.-exp(-den*step*.025);vec3 tint=mix(vec3(.14,.13,.12),vec3(.33,.34,.36),v);tint*=mix(.28,1.,rwSevere.z);result+=T*opacity*tint;T*=1.-opacity;if(T<.02)break;}
  col=col*T+result;}}}
  if(rwHaboob.w>.001){vec2 n=rwHaboob.yz;vec2 slab=exSlab(dot(o.xy,n)-rwHaboob.x,dot(rd.xy,n),-4200.,880.),region=exSlab(o.y,rd.y,rwSevereBounds.x,rwSevereBounds.w),vertical=exSlab(o.z,rd.z,rwSevere.y-200.,rwSevere.y+650.);float lo=max(0.,max(slab.x,max(region.x,vertical.x))),hi=min(limit,min(slab.y,min(region.y,vertical.y)));if(hi>lo){float step=(hi-lo)/float(${mobile?10:16}),T=1.;vec3 result=vec3(0.);for(int j=0;j<${mobile?10:16};j++){vec3 p=o+rd*(lo+(float(j)+.5)*step);float q=dot(p.xy,n)-rwHaboob.x;float height=p.z-rwSevere.y;float noise=exNoise(p*.006+vec3(-rwSevere.x*.13,0.,rwSevere.x*.009));float envelope=smoothstep(-4200.,-1250.,q)*(1.-smoothstep(120.,880.,q+350.*(noise-.5)))*smoothstep(rwSevereBounds.x,rwSevereBounds.y,p.y);float den=envelope*(1.-smoothstep(130.,340.+155.*noise,height))*rwHaboob.w*(.35+.65*noise);float opacity=1.-exp(-den*step*.0035);result+=T*opacity*vec3(.62,.43,.23)*mix(.20,.95,rwSevere.z);T*=1.-opacity;if(T<.02)break;}col=col*T+result;}}
  return col;
 }`;
  if(src.includes('vec3 atmosphere(vec3 c')){src=src.replace('vec3 atmosphere(vec3 c',decl+fx+'\nvec3 atmosphere(vec3 c');let a=src.indexOf('vec3 atmosphere(vec3 c'),end=src.indexOf('\n}',a);let fn=src.slice(a,end);if(fn.includes('return c;'))fn=fn.replace('return c;','return extremeAtmosphere(c,eye.xyz,normalize(ray),dist);');else fn=fn.replace(/return ([^;]+);\s*$/,'return extremeAtmosphere($1,eye.xyz,normalize(ray),dist);');src=src.slice(0,a)+fn+src.slice(end);}
  if(kind==='Clouds'){if(!src.includes('vec3 extremeAtmosphere('))src=src.replace('void main(){',decl+fx+'\nvoid main(){');src=src.replace('pixel=vec4(colour,1.);','pixel=vec4(extremeAtmosphere(colour,eye.xyz,r,35000.),1.);');}
  return src;
 }
 function uniforms(gl,u,w){let e=w.extreme;if(!e)return;const t=e.tornado,s=e.sandstorm,put=(n,a)=>{if(u[n]!=null)gl.uniform4f(u[n],...a)};put('rwTornado',[t.x,t.z,t.base,t.strength]);put('rwVortex',[t.height,t.radius,0,0]);put('rwHaboob',[s.front,s.nx,s.nz,s.strength]);put('rwSevere',[w.elapsed%8192,s.base,w.daylight,Math.max(t.local,s.local)]);put('rwSevereBounds',e.southBounds);}
 return {sample,combineWeather,applyWind,shade,uniforms};
})();


/* Rally World deterministic, continuous forecast. All values are in world metres
 * and real elapsed seconds; no wall-clock advancement while menus are open. */
const RallyWorldWeather=(()=>{
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,n)=>{let t=clamp((n-a)/(b-a));return t*t*(3-2*t)},norm=a=>{let d=Math.hypot(...a);return a.map(n=>n/d)};
 const schedule=[[0,.12,0,0],[95,.18,0,0],[230,.84,.10,0],[315,.92,.80,0],[405,.83,.24,.25],[500,.97,.13,1],[610,.92,.20,.79],[690,.66,.23,.15],[795,.34,.07,0],[960,.12,0,0]];
 function forecast(elapsed,x,z){const t=((elapsed+18*Math.sin(x*.00041)+12*Math.sin(z*.00029))%960+960)%960;let i=1;while(i<schedule.length-1&&t>schedule[i][0])i++;const a=schedule[i-1],b=schedule[i],f=smooth(a[0],b[0],t);return a.slice(1).map((n,j)=>mix(n,b[j+1],f));}
 function sample(elapsed,pos={}){
  const {x=0,z=0,world}=pos,b=world?.bounds||{minZ:-9000,maxZ:9000},nz=clamp((z-b.minZ)/(b.maxZ-b.minZ)),elevation=world?.terrainHeight?.(x,z)||0;
  const day=((elapsed/3600)%1+1)%1,hour=(8+24*day)%24,a=(hour-12)*Math.PI/12,sun=norm([-Math.sin(a),.36*Math.cos(a),.93*Math.cos(a)]),alt=sun[2];
  const daylight=smooth(-.175,.19,alt),power=smooth(-.035,.24,alt),moon=norm(sun.map(n=>-n)),lightDir=alt>.018?sun:moon;
  let [cover,precip,fog]=forecast(elapsed,x,z);const temp=24-29*(1-nz)-.0057*Math.max(0,elevation)+4*Math.cos(a),snowFraction=1-smooth(-1,4,temp),desert=smooth(.69,.92,nz)*(1-smooth(300,1400,elevation));
  precip*=1-.76*desert; fog*=1-.62*desert;
  let rain=precip*(1-snowFraction),snow=precip*snowFraction,[,prev]=forecast(elapsed-80,x,z),wetness=clamp((rain*.7+prev*(1-snowFraction)*.72)*(1-.50*desert)),snowCover=clamp(snowFraction*(snow*.82+prev*.46));
  let phase=alt<-.16?'Night':alt<-.028?'Blue hour':alt<.17?(hour<12?'Sunrise':'Sunset'):'Daylight',condition=snow>.17?'Snow':rain>.14?'Rain':fog>.35?'Fog':cover>.68?'Overcast':'Blue sky';
  const warm=power*(1-smooth(.16,.51,alt)),dim=1-.69*cover,ambient=[mix(.032,.67,daylight)*dim,mix(.047,.72,daylight)*dim,mix(.092,.81,daylight)*dim],key=[(1.34*power*dim+.025)*(1+.25*warm),(1.20*power*dim+.035)*(1-.25*warm),(1.05*power*dim+.065)*(1-.53*warm)],air=[mix(.035,.65,daylight),mix(.052,.73,daylight),mix(.092,.83,daylight)].map((v,i)=>mix(v,[.67,.69,.70][i]*Math.max(.1,daylight),cover*.55));
  const h=Math.floor(hour),min=Math.floor((hour-h)*60),timeLabel=String(h).padStart(2,'0')+':'+String(min).padStart(2,'0');
  let w={elapsed,hour,timeLabel,label:condition,phase,condition,cover,rain,snow,fog,wetness,snowCover,daylight,lamps:Math.max(1-smooth(.07,.34,daylight),precip*.48,fog*.75),temperature:temp,sun,lightDir,ambient,key,air};
  return typeof RallyWorldExtreme!=='undefined'?RallyWorldExtreme.combineWeather(w,pos):w;
 }
 function read(){try{return Math.max(0,Number(sessionStorage.getItem('rallyWorld.weather.elapsed.v1'))||0)}catch{return 0}}
 function advance(car,dt){const c=car.c;if(!c.world)return;c.weatherElapsed=(c.weatherElapsed??read())+Math.max(0,dt);if(Math.floor(c.weatherElapsed/3)!==Math.floor((c.weatherElapsed-dt)/3))try{sessionStorage.setItem('rallyWorld.weather.elapsed.v1',String(c.weatherElapsed))}catch{}}
 function updateMaterial(c,s,m){
  const elapsed=c.weatherElapsed??(c.weatherElapsed=read()),p=c.pose;
  if(!c.weather||Math.abs(c.weather.elapsed-elapsed)>.049||Math.hypot((c._weatherX??p.x)-p.x,(c._weatherZ??p.y)-p.y)>8){c.weather=sample(elapsed,{x:p.x,z:p.y,world:c.world});c._weatherX=p.x;c._weatherZ=p.y;}
  const w=c.weather,grip=(s.grip??m.grip)*(1-.21*w.wetness-.31*w.snowCover)*(1-.19*(w.extreme?.sandstorm?.local||0)-.10*(w.extreme?.tornado?.local||0));
  return {...m,grip,wet:Math.max(m.wet||0,w.wetness),snow:Math.max(m.snow||0,w.snowCover),rough:m.rough+(w.snowCover*.10),typ:w.snow>.18||w.snowCover>.34?'swe':w.rain>.18&&m.typ==='ger'?'fir':m.typ};
 }
 const decl='uniform vec4 worldSun,worldLight,worldAmbient,worldKey,worldAir,worldWeather,worldSky,worldSnow;\n';
 function replaceFn(s,signature,replacement){let i=s.indexOf(signature);if(i<0)return s;let a=s.indexOf('{',i),d=1,j=a+1;for(;d&&j<s.length;j++){if(s[j]==='{')d++;if(s[j]==='}')d--}return s.slice(0,i)+replacement+s.slice(j)}
 const sky=`float rwHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float rwNoise(vec3 p){vec3 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(rwHash(q),rwHash(q+vec3(1,0,0)),f.x),mix(rwHash(q+vec3(0,1,0)),rwHash(q+vec3(1,1,0)),f.x),f.y),mix(mix(rwHash(q+vec3(0,0,1)),rwHash(q+vec3(1,0,1)),f.x),mix(rwHash(q+vec3(0,1,1)),rwHash(q+vec3(1,1,1)),f.x),f.y),f.z);}
 vec3 tourLandscape(vec3 r){
  float h=max(0.,r.z),d=worldSky.x,sun=max(0.,dot(r,worldSun.xyz)),tw=1.-smoothstep(.03,.45,abs(worldSun.z));
  vec3 zen=mix(vec3(.013,.022,.058),vec3(.23,.45,.76),d),c=mix(worldAir.rgb,zen,smoothstep(0.,.85,h));
  c+=vec3(.52,.23,.065)*tw*pow(sun,9.)*(1.-h*.75);
  vec3 p=r/(.22+max(0.,r.z))*2.8+vec3(worldSky.w*.009,worldSky.w*.003,0.);
  float n=.56*rwNoise(p)+.27*rwNoise(p*2.08)+.12*rwNoise(p*4.31)+.05*rwNoise(p*8.1);
  float threshold=mix(.78,.30,worldWeather.x);float cloud=smoothstep(threshold-.10,threshold+.14,n)*smoothstep(-.08,.04,r.z);
  vec3 cloudCol=mix(vec3(.065,.075,.105),mix(vec3(.82,.85,.89),vec3(.35,.39,.45),worldWeather.y*.75+worldSky.z*.20),d);
  c=mix(c,cloudCol*(.78+.29*n)+vec3(.18,.08,.025)*tw*pow(sun,3.),cloud*.94);
  c+=vec3(1.5,1.32,1.06)*pow(sun,4200.)*smoothstep(-.045,.03,worldSun.z)*(1.-cloud*.93);
  float star=pow(rwHash(floor(r*1300.)),42.);c+=vec3(.5,.57,.74)*star*(1.-d)*(1.-cloud)*smoothstep(.01,.23,h);
  float moon=pow(max(0.,dot(r,-worldSun.xyz)),2500.);c+=vec3(.31,.38,.52)*moon*(1.-d)*(1.-cloud);
  return mix(worldAir.rgb*.48,c,smoothstep(-.28,-.025,r.z));
 }`;
 const beam=`vec3 headlamps(vec3 point){vec3 p=point-beamOrigin.xyz;float planar=max(length(stageAim.xy),.001);vec2 f=stageAim.xy/planar;float z=dot(p.xy,f);if(z<0.||z>164.)return vec3(0);float x=dot(p.xy,vec2(f.y,-f.x)),y=p.z-z*stageAim.z/planar;float w=1.9+z*.17;float fan=exp(-pow(x/w,2.)*2.1)*exp(-pow((y+.021*z)/(1.+z*.024),2.)*2.5);float spot=exp(-pow((abs(x)-.67)/(1.35+.055*z),2.)*2.2)*exp(-pow((y+.022*z)/(1.+.019*z),2.)*2.1);return vec3(2.8,2.57,2.24)*(fan*.65+spot)*worldWeather.w/(1.+z*z*.00072)*(1.-smoothstep(90.,164.,z));}`;
 const prec=`float rwRand(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 vec3 rwPrecip(vec3 col,vec2 coord){vec2 uv=coord*vec2(95.,51.);float t=worldSky.w;vec2 q=uv+vec2(t*10.,t*36.);vec2 f=fract(q),id=floor(q);float seed=rwRand(id);float streak=(1.-smoothstep(.015,.11,abs(f.x-.5-.24*f.y)))*smoothstep(.08,.3,f.y)*(1.-smoothstep(.62,.91,f.y))*step(.74,seed);q=uv*.69+vec2(t*2.7,t*3.9);f=fract(q);id=floor(q);seed=rwRand(id);float flake=(1.-smoothstep(.025,.14,length(f-vec2(.5+.16*sin(t*.8+seed*6.),.5))))*step(.68,seed);return mix(col,vec3(.75,.81,.87),clamp(streak*worldWeather.y*.42+flake*worldWeather.z*.75,0.,.64));}`;
 function shade(kind,src,vertex=false){
  if(vertex)return src;
  if(src.includes('const vec3 sunlight=')){
   src=src.replace(/const vec3 sunlight=normalize\([^;]+;/,decl+'#define sunlight (worldLight.xyz)\n').replace(/const vec3 air=[^;]+;/,'#define air (worldAir.rgb)\n').replace(/const vec3 ambientLight=[^;]+;/,'#define ambientLight (worldAmbient.rgb)\n').replace(/const vec3 keyLight=[^;]+;/,'#define keyLight (worldKey.rgb)\n');
   src=replaceFn(src,'vec3 tourLandscape(vec3 r)',sky);src=replaceFn(src,'vec3 capturedOvercast(vec3 r)','vec3 capturedOvercast(vec3 r){return tourLandscape(r);}');
   src=replaceFn(src,'vec3 headlamps(vec3 point)',beam);
   src=src.replace('return fill+key;','return fill+key+headlamps(p)*max(0.18,n.z);').replace('vec3 fill=mix(ground,ambientLight,hemi);','ground*=mix(.045,1.,worldSky.x);vec3 fill=mix(ground,ambientLight,hemi);');
   src=src.replace(/float f=1\.-exp\(-[^;]+;/,'float f=1.-exp(-(.000115+.023*worldSky.z+.0017*worldWeather.y+.0019*worldWeather.z)*dist-.000000045*far*far);');
   src=src.replace('if(cabinNight)fill=vec3(.020)+ambientLight*.11+passive*.24;','fill=mix(vec3(.020)+ambientLight*.11+passive*.24,fill,worldSky.x);');
   if(kind==='Forest floor')src=src.replace('vec3 normal=tag==2','if(tag==2||(tag>=50&&tag<=58)){c*=1.-worldSky.y*.25;c=mix(c,vec3(.75,.80,.86),worldSnow.x*(tag==2?.67:.54));if(tag>=50&&tag<=58){vec3 rr=reflect(normalize(ray),normalize(n));float glint=pow(1.-abs(dot(normalize(n),normalize(ray))),4.);c=mix(c,tourLandscape(rr)*.65,worldSky.y*glint*.36);}}vec3 normal=tag==2');
   if(kind==='Works paint')src=src.replace(/float activeLight=[^;]+;/,'float activeLight=mix(.05,.48,worldWeather.w);');
  }
  if((kind==='Lens'||kind==='Chase lens')&&src.includes('photoGrade(c,photoOptics.x)')){
   src=src.replace('void main(){',decl+prec+'\nvoid main(){').replace('c=photoGrade(c,photoOptics.x);','c=rwPrecip(photoGrade(c,photoOptics.x),gl_FragCoord.xy/vec2(1600.,900.));');
  }
  return src;
 }
 function uniforms(gl,u,w){if(!w)return;const put=(n,a)=>{if(u[n]!=null)gl.uniform4f(u[n],a[0],a[1],a[2],a[3]||0)};put('worldSun',w.sun);put('worldLight',w.lightDir);put('worldAmbient',w.ambient);put('worldKey',w.key);put('worldAir',w.air);put('worldWeather',[w.cover,w.rain,w.snow,w.lamps]);put('worldSky',[w.daylight,w.wetness,w.fog,w.elapsed%8192]);put('worldSnow',[w.snowCover,0,0,0]);if(typeof RallyWorldExtreme!=='undefined')RallyWorldExtreme.uniforms(gl,u,w);}
 return {sample,forecast,advance,updateMaterial,shade,uniforms,replaceFn,read};
})();


const RallyWorld=(()=>{
 const enabled=()=>typeof location!=="undefined"&&new URLSearchParams(location.search).get("mode")==="world";
 let geography;const get=()=>geography??=globalThis.WorldGeography.create(61);
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const materials={tarmac:{grip:.99,rough:.06,texture:.105,typ:"ger",density:.23,snow:0,soft:0,wet:0},wet:{grip:.83,rough:.16,texture:.19,typ:"fir",density:.48,snow:0,soft:0,wet:1},gravel:{grip:.74,rough:.66,texture:.74,typ:"fin",density:.92,snow:0,soft:0,wet:0},dirt:{grip:.63,rough:.57,texture:.62,typ:"por",density:1,snow:0,soft:0,wet:0},sand:{grip:.53,rough:.76,texture:.66,typ:"sar",density:1.12,snow:0,soft:.18,wet:0},snow:{grip:.49,rough:.31,texture:.43,typ:"swe",density:.9,snow:1,soft:.88,wet:0},ice:{grip:.32,rough:.12,texture:.19,typ:"swe",density:.42,snow:.75,soft:.96,wet:0}};
 function locationSpawn(){const q=new URLSearchParams(location.search),w=get(),center=w.nearestRoad(0,0,w.width/3)||w.nodes[0];const x=q.has("x")?Number(q.get("x")):center.x,z=q.has("z")?Number(q.get("z")):center.z;return w.spawn(Number.isFinite(x)?x:0,Number.isFinite(z)?z:0);}
 function height(c,x,y){return typeof WorldRender!=="undefined"&&WorldRender.driveHeight?WorldRender.driveHeight(c.world,x,y):c.world.terrainHeight(x,y);}
 function createCourse(){const w=get(),spawn=locationSpawn(),stage={...RallyStage.find("ouninpohja"),id:"open-world",name:"Rally World",surface:"Mixed surfaces",world:true,rain:false,typ:"fin",zones:[],grip:.9};const c={stage,world:w,spawn,pose:{x:spawn.x,y:spawn.z,heading:spawn.heading},length:1e9,road:Array.from({length:121},()=>[0,0,0,0,0,10000]),solid:[],lights:null};c.heightAt=(x,y)=>height(c,x,y);return c;}
 function point(c,d=0,lat=0){const p=c.pose,s=Math.sin(p.heading),co=Math.cos(p.heading);if(c._pointsPose!==p){c._pointsPose=p;c._points=new Map()}const k=d+":"+lat,cached=c._points.get(k);if(cached)return cached;const x=p.x+s*d+co*lat,y=p.y+co*d-s*lat,out=[x,y,height(c,x,y),p.heading,0,10000];if(c._points.size<50)c._points.set(k,out);return out;}
 function updateMaterial(car){const c=car.c,p=c.pose,s=c.world.sample(p.x,p.y),m=materials[s.surface]||materials.dirt;c.sample=s;c.stage.worldMaterial=RallyWorldWeather.updateMaterial(c,s,m);c.stage.rain=c.weather.rain+c.weather.snow*.25>.018;car.off=s.onRoad?0:s.water?.56:.38;return c.stage.worldMaterial;}
 function reset(car,initial=true){const c=car.c,s=initial?c.spawn:c.world.spawn(c.pose.x,c.pose.y);c.pose={x:s.x,y:s.z,heading:s.heading};car.d=car.lat=car.yaw=0;car.worldDistance=initial?0:car.worldDistance||0;updateMaterial(car);}
 function recover(car){const c=car.c,p=c.pose,road=c.world.nearestRoad(p.x,p.y,2500);if(road)c.pose={x:road.x,y:road.z,heading:road.heading};const keep={t:car.t,clock:car.clock,hits:car.hits,running:car.running,recoveries:car.recoveries+1,worldDistance:car.worldDistance};Object.assign(car,yi(),keep);car.airWorld=null;car.air=0;car.airborne=false;car.airV=0;car.bump=0;updateMaterial(car);return true;}
 function tick(car,dt,input){if(dt>1/120+1e-8){const steps=Math.ceil(dt*120-1e-8);for(let j=0;j<steps;j++)tick(car,dt/steps,input);return;}const c=car.c,old=c.pose;if(!c.sample)updateMaterial(car);
  RallyWorldExtreme.applyWind(car,dt);car._worldInner=true;
  try{car.tick(dt,input)}finally{car._worldInner=false;}
  const [x,y]=point(c,car.d,car.lat),heading=angle(old.heading+car.yaw),bounds=c.world.bounds,nx=clamp(x,bounds.minX,bounds.maxX),ny=clamp(y,bounds.minZ,bounds.maxZ);if(nx!==x||ny!==y){car.vel*=.25;car.side*=.25;car.slip*=.45;}car.worldDistance=(car.worldDistance||0)+Math.hypot(nx-old.x,ny-old.y);c.pose={x:nx,y:ny,heading};car.d=car.lat=car.yaw=0;updateMaterial(car);RallyWorldTraffic.active(c.world).update(dt,{x:nx,z:ny,heading,speed:Math.max(0,car.vel),length:4.7,width:1.85});car.heave=0;car.grade=0;car.crossfall=clamp((height(c,nx+Math.cos(heading)*.85,ny-Math.sin(heading)*.85)-height(c,nx-Math.cos(heading)*.85,ny+Math.sin(heading)*.85))/1.7,-.34,.34);}
 function contact(car,dt){if(!dt||car.airborne&&car.air>1.8)return;const c=car.c,origin=point(c,car.d,car.lat),p=c.pose;let cache=c._contactCache;if(!cache||Math.hypot(origin[0]-cache.x,origin[1]-cache.y)>3)cache=c._contactCache={x:origin[0],y:origin[1],objects:typeof WorldRender!=="undefined"?WorldRender.colliders(c.world,origin[0],origin[1],18):[]};
 const trafficContacts=RallyWorldTraffic.active(c.world).contacts(origin[0],origin[1],origin[2],10).map(o=>({...o,heading:-o.heading,bounds:[[-o.r,-o.length*.5,0],[o.r,o.length*.5,1.8]],scale:1}));
 for(const o of [...(cache.objects||[]),...trafficContacts]){const [x,y]=point(c,car.d,car.lat),heading=p.heading+car.yaw,s=Math.sin(heading),co=Math.cos(heading);let hit=null;
 if((o.kind==="house"||o.kind==="traffic")&&o.bounds){const cs=Math.cos(o.heading),sn=Math.sin(o.heading),scale=o.scale,lo=o.bounds[0].map(v=>v*scale),hi=o.bounds[1].map(v=>v*scale);for(const along of [-1.30,0,1.30]){const wx=x+along*s-o.x,wy=y+along*co-o.z,lx=wx*cs+wy*sn,ly=-wx*sn+wy*cs,qx=clamp(lx,lo[0],hi[0]),qy=clamp(ly,lo[1],hi[1]),ax=lx-qx,ay=ly-qy,d=Math.hypot(ax,ay);let nx,ny,pen;if(d>.00001){if(d>=.91)continue;nx=ax/d;ny=ay/d;pen=.91-d}else{const edges=[[lx-lo[0],-1,0],[hi[0]-lx,1,0],[ly-lo[1],0,-1],[hi[1]-ly,0,1]].sort((a,b)=>a[0]-b[0]);[pen,nx,ny]=edges[0];pen+=.91}if(!hit||hit.pen<pen)hit={ux:nx*cs-ny*sn,uy:nx*sn+ny*cs,pen,along}}}
 else{const dx=x-o.x,dy=y-o.z,along=clamp(-(dx*s+dy*co),-1.25,1.25),ax=dx+along*s,ay=dy+along*co,d=Math.hypot(ax,ay),min=.91+o.r;if(d<min&&d>.00001)hit={ux:ax/d,uy:ay/d,pen:min-d,along}}
 if(!hit)continue;const {ux,uy,pen,along}=hit;car.lat+=pen*(ux*Math.cos(p.heading)-uy*Math.sin(p.heading));car.d+=pen*(ux*Math.sin(p.heading)+uy*Math.cos(p.heading));const f=car.vel*s+car.side*co,g=car.vel*co-car.side*s,v=f*ux+g*uy;if(v<0){const push=-v*1.05,fx=f+push*ux,fy=g+push*uy;car.vel=fx*s+fy*co;car.side=fx*co-fy*s;car.slip=clamp(car.slip+push*along*(co*ux-s*uy)*.24,-2.6,2.6);if(v<-.3){al(car,-v);car.impactSerial=(car.impactSerial||0)+1;car.lastImpactStrength=clamp(-v/22,.05,1);car.lastImpactKind=o.kind;}}}}
 function roadFeel(car,speed){const mat=car.c.stage.worldMaterial||materials.tarmac,ground=car.airborne?0:1,relief=(point(car.c,2)[2]+point(car.c,-2)[2]-2*point(car.c,0)[2])*.25,bump=ground*clamp(Math.max(0,Math.abs(relief)-.008)/.028*Math.min(1.42,Math.abs(speed)/22),0,1);return {texture:mat.texture,bump,joint:0,visual:ground*Math.min(1,.085+.915*mat.texture+.65*bump),lift:Math.sign(relief)*bump*.007};}
 return {enabled,get,locationSpawn,createCourse,point,height,reset,recover,tick,contact,roadFeel,materials};
})();

const WorldMenu=(()=>{
 let cursor=null,wasPaused=false,opened=false,canvas,lastRegion="",lastWeather="",lastPad=0,terrainImage=null,zoom=1,zoomCenter={u:.5,v:.5};
 function home(){const u=new URL(location.href);for(const k of ["mode","stage","x","z","start"])u.searchParams.delete(k);location.assign(u.href)}
 function spawn(pos){const u=new URL(location.href);u.searchParams.delete("stage");u.searchParams.set("mode","world");u.searchParams.set("x",pos.x.toFixed(3));u.searchParams.set("z",pos.z.toFixed(3));u.searchParams.set("start","1");rallyFullscreen();location.assign(u.href);}
 function viewport(){const h=.5/zoom,u=Math.max(h,Math.min(1-h,zoomCenter.u)),v=Math.max(h,Math.min(1-h,zoomCenter.v));return {u:u-h,v:v-h,size:1/zoom};}
 function fromScreen(u,v){const b=viewport();return RallyWorld.get().spawnFromMap(b.u+u*b.size,b.v+v*b.size);}
 function changeZoom(dir,anchor){const w=RallyWorld.get();zoomCenter=anchor||w.worldToMap(cursor.x,cursor.z);zoom=Math.max(1,Math.min(4,zoom*(dir>0?2:.5)));draw();}
 function draw(){if(!opened)return;const w=RallyWorld.get();globalThis.WorldGeography.drawMap(canvas,w,{selected:cursor,terrainImage});
  if(T.c.world&&T.c.weather?.extreme?.active){const ctx=canvas.getContext("2d"),e=T.c.weather.extreme;const mark=(x,z,label)=>{const p=w.worldToMap(x,z),a=p.u*canvas.width,b=p.v*canvas.height;if(p.u<0||p.u>1||p.v<0||p.v>1)return;ctx.save();ctx.fillStyle="#ffc95c";ctx.strokeStyle="#131710";ctx.lineWidth=3;ctx.beginPath();ctx.arc(a,b,10,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.textAlign="center";ctx.font="700 15px Arial";ctx.strokeText(label,a,b-16);ctx.fillText(label,a,b-16);ctx.restore();};if(e.tornado.active)mark(e.tornado.x,e.tornado.z,"TORNADO");if(e.sandstorm.active){const t=e.sandstorm;mark((t.x-t.z*(t.ny||.17255))/(t.nx||.985),t.z,"SANDSTORM");}}
  if(zoom>1){const r=viewport(),ctx=canvas.getContext("2d"),ww=canvas.width,hh=canvas.height;ctx.drawImage(canvas,r.u*ww,r.v*hh,r.size*ww,r.size*hh,0,0,ww,hh);}
  V("world-map-zoom-level").textContent=zoom+"×";V("world-map-zoom-in").disabled=zoom>=4;V("world-map-zoom-out").disabled=zoom<=1;const s=w.sample(cursor.x,cursor.z);V("world-map-location").textContent=s.region+" · "+s.surface.toUpperCase()+" · "+Math.round(s.height)+" m";}
 function open(){if(opened)return;wasPaused=Se;if(!Se&&!T.done)rt(true);opened=true;zoom=1;zoomCenter={u:.5,v:.5};V("world-map-panel").hidden=false;canvas=V("world-map-canvas");canvas.width=1280;canvas.height=720;const w=RallyWorld.get(),center=w.nearestRoad(0,0,w.width/3)||w.nodes[0];cursor=T.c.world?{x:T.c.pose.x,z:T.c.pose.y}:{x:center.x,z:center.z};V("world-map-stats").textContent=(w.width*w.depth/1e6)+" km²  /  "+w.edges.length+" roads  /  "+w.regions.length+" regions";canvas.focus?.();draw();}
 function close(){if(!opened)return;opened=false;V("world-map-panel").hidden=true;if(!wasPaused&&!T.done)rt(false);V(T.c.world?"world-pause":"drive").focus?.();}
 function move(dx,dy){const w=RallyWorld.get(),step=w.width/100;cursor.x=Math.max(w.bounds.minX,Math.min(w.bounds.maxX,cursor.x+dx*step));cursor.z=Math.max(w.bounds.minZ,Math.min(w.bounds.maxZ,cursor.z+dy*step));if(zoom>1)zoomCenter=w.worldToMap(cursor.x,cursor.z);draw();}
 function key(e){if(!opened)return false;if(e.code==="Tab"){const c=[V("world-map-back"),V("world-map-zoom-out"),V("world-map-zoom-in"),canvas,V("world-map-spawn")].filter(b=>!b.disabled),i=c.indexOf(document.activeElement);c[(i+(e.shiftKey?-1:1)+c.length)%c.length]?.focus?.();e.preventDefault();return true;}const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code||e.key];if(d){e.preventDefault();move(...d)}else if(e.code==="Escape"||e.key==="Escape"){e.preventDefault();close()}else if(e.code==="Enter"||e.code==="Space"){if(e.target?.id==="world-map-back")close();else if(e.target?.id?.startsWith("world-map-zoom"))e.target.click();else spawn(cursor);e.preventDefault()}return true;}
 function pad(o,pressed,edges){if(edges[0]){spawn(cursor);return}if(edges[1]||edges[9]){close();return}const now=performance.now();if(now-lastPad<105)return;const x=(+!!pressed[15]-+!!pressed[14])||(Math.abs(o.axes[0]||0)>.38?Math.sign(o.axes[0]):0),y=(+!!pressed[13]-+!!pressed[12])||(Math.abs(o.axes[1]||0)>.38?Math.sign(o.axes[1]):0);if(x||y){lastPad=now;move(x,y);}}
 function install(){if(typeof Image!=="undefined"&&globalThis.WorldGeography.loadMapTerrain)globalThis.WorldGeography.loadMapTerrain().then(im=>{terrainImage=im;if(opened)draw()}).catch(()=>{});V("drive").onclick=open;V("world-pause").onclick=open;V("world-map-back").onclick=close;const el=V("world-map-canvas");el.addEventListener("click",e=>{if(!opened)return;const b=el.getBoundingClientRect();spawn(fromScreen((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height))});el.addEventListener("wheel",e=>{if(!opened)return;e.preventDefault();const b=el.getBoundingClientRect(),r=viewport();changeZoom(e.deltaY<0?1:-1,{u:r.u+(e.clientX-b.left)/b.width*r.size,v:r.v+(e.clientY-b.top)/b.height*r.size})},{passive:false});V("world-map-zoom-in").onclick=()=>changeZoom(1);V("world-map-zoom-out").onclick=()=>changeZoom(-1);V("world-map-spawn").onclick=()=>spawn(cursor);if(T.c.world){document.title="Open World • Rally World";Ui(".brand b").textContent="Rally World";V("pause-title").textContent="Free drive paused";V("watch").textContent="Main menu";V("restart").textContent="Restart here";V("world-time").hidden=false;hud(T);}}
 function distance(car){return (car.worldDistance/1000).toFixed(2)+" km  •  "+(car.c.sample?.surface||"").toUpperCase();}
 function hud(car){const w=car.c.weather;if(w){const label=w.timeLabel+" · "+w.label;if(label!==lastWeather){lastWeather=label;V("world-time").textContent=label;}}const r=car.c.sample?.region||"Open World";if(r!==lastRegion){lastRegion=r;Ui(".brand .mono").textContent="OPEN WORLD  /  "+r.toUpperCase();Ui("#menu .stamp").textContent="OPEN WORLD  /  "+r.toUpperCase()}}
 return {open,close,home,key,pad,install,distance,hud};
})();

/* OPEN_WORLD_TRAFFIC */
/* Deterministic, local two-way traffic for the world road graph. Distances in metres. */
globalThis.RallyWorldTraffic=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const lerp=(a,b,t)=>a+(b-a)*t;
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const byType={bmw:{length:4.67,width:1.88,speed:22},ferrari:{length:4.70,width:1.98,speed:24},bus:{length:11.4,width:2.48,speed:16},sport:{length:4.35,width:1.92,speed:23},hatch:{length:4.12,width:1.73,speed:18}};
 function locate(e,s,dir=1){
  const p=e.points; s=clamp(s,0,e.length);let lo=0,hi=p.length-1;
  while(hi-lo>1){let m=(lo+hi)>>1;if(p[m].distance<=s)lo=m;else hi=m;}
  const a=p[lo],b=p[hi],t=clamp((s-a.distance)/Math.max(.001,b.distance-a.distance),0,1),h=Math.atan2(b.x-a.x,b.z-a.z)+(dir<0?Math.PI:0);
  const lane=e.width*.25;
  // Taper lane offset near nodes to negotiate narrow turning arcs smoothly.
  const offset=lane*clamp(Math.min(s,e.length-s)/8,0,1);
  return {x:lerp(a.x,b.x,t)+Math.cos(h)*offset,z:lerp(a.z,b.z,t)-Math.sin(h)*offset,y:lerp(a.y,b.y,t),heading:wrap(h),pitch:Math.atan2((b.y-a.y)*dir,Math.max(.001,b.distance-a.distance))};
 }
 function create(world,opts={}){
  let cars=[],counter=0,clock=0,spawnClock=0,seed=(opts.seed??6147)>>>0,holds=new Map(),transitions=0,spawns=0;
  const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  const max=opts.max??22,types=opts.types||['hatch','hatch','hatch','bus','bmw','bmw','sport','ferrari'];
  const targetSpeed=(e,k)=>Math.min(byType[k].speed,e.surface==='snow'?10:e.surface==='sand'?10:e.major?24:14);
  const pos=(c)=>locate(c.edge,c.s,c.dir);
  function add(e,s,dir,kind){
   const p=locate(e,s,dir),c={id:counter++,kind,edge:e,s,dir,...p,speed:targetSpeed(e,kind)*.65,target:targetSpeed(e,kind),length:byType[kind].length,width:byType[kind].width,roll:0,turn:0,brake:false};
   if(cars.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<(o.length+c.length)*.5+9))return null;
   cars.push(c);spawns++;return c;
  }
  function spawn(player){
   const radius=opts.radius??650;
   let near=world.queryRoads(player.x-radius,player.z-radius,player.x+radius,player.z+radius);
   if(!near.length)return;
   for(let tries=0;tries<36&&cars.length<max;tries++){
    const e=near[Math.floor(random()*near.length)],s=10+random()*Math.max(0,e.length-20),dir=random()<.5?-1:1,kind=types[Math.floor(random()*types.length)],p=locate(e,s,dir),d=Math.hypot(p.x-player.x,p.z-player.z);
    if(d>115&&d<radius&&(kind!=='bus'||e.major))add(e,s,dir,kind);
   }
  }
  function route(c){
   const node=world.nodes[c.dir>0?c.edge.b:c.edge.a],choices=[];
   for(const id of node.links){const e=world.edges[id];if(e===c.edge||c.kind==='bus'&&!e.major)continue;
    const dir=e.a===node.id?1:-1,p=locate(e,dir>0?Math.min(12,e.length):Math.max(0,e.length-12),dir),delta=Math.abs(wrap(p.heading-c.heading));
    choices.push({edge:e,dir,cost:delta+random()*1.08+(e.major?0:.25)});
   }
   if(!choices.length)return {edge:c.edge,dir:-c.dir};
   choices.sort((a,b)=>a.cost-b.cost);return choices[0];
  }
  function update(dt,player){
   if(!(dt>0&&Number.isFinite(dt)))return;
   dt=Math.min(dt,.12);clock+=dt;spawnClock-=dt;
   if(player&&spawnClock<=0){spawnClock=.8;const r=(opts.radius??650)+180;cars=cars.filter(c=>Math.hypot(c.x-player.x,c.z-player.z)<r);spawn(player);}
   // Junction owner is released after it clears the conflict area or is removed.
   holds.clear();
   for(const c of cars){
    const end=c.dir>0?c.edge.length-c.s:c.s,node=c.dir>0?c.edge.b:c.edge.a;
    if(end<Math.max(8,c.speed*1.1)&&(!holds.has(node)||end<holds.get(node).end))holds.set(node,{id:c.id,end});
   }
   const previous=cars.map(c=>({...c}));
   for(const c of cars){
    let desired=c.target;const end=c.dir>0?c.edge.length-c.s:c.s,node=c.dir>0?c.edge.b:c.edge.a;
    if(end<42){c.plan??=route(c);const nxt=locate(c.plan.edge,c.plan.dir>0?Math.min(16,c.plan.edge.length):Math.max(0,c.plan.edge.length-16),c.plan.dir);
      const turn=Math.abs(wrap(nxt.heading-c.heading));desired=Math.min(desired,Math.max(4,13-3.7*turn)+Math.max(0,end-8)*.44);
      if(holds.has(node)&&holds.get(node).id!==c.id&&end<25)desired=Math.min(desired,Math.sqrt(Math.max(0,end-7)*5));
    }
    const ahead=(o)=>{
     const dx=o.x-c.x,dz=o.z-c.z,along=dx*Math.sin(c.heading)+dz*Math.cos(c.heading),lateral=Math.abs(dx*Math.cos(c.heading)-dz*Math.sin(c.heading));
     const clearance=(c.length+(o.length||4.6))*.5+3;
     if(along>0&&along<Math.max(24,c.speed*2.3)&&lateral<(c.width+(o.width||1.8))*.5+.6){
       const front=o.heading===undefined?0:Math.cos(wrap(o.heading-c.heading))*(o.speed||0);
       desired=Math.min(desired,Math.max(0,front)+Math.sqrt(Math.max(0,along-clearance)*4.2));
       if(along<clearance)desired=0;
     }
    };
    for(const o of previous){if(o.id!==c.id)ahead(o);}
    if(player)ahead(player);
    const old=c.speed;c.speed=clamp(old+clamp(desired-old,-7*dt,2.2*dt),0,Math.max(desired,old));
    c.brake=c.speed<old-.02;c.roll+=c.speed*dt/.34;
    let distance=c.speed*dt;
    if(distance>=end){
      const plan=c.plan??route(c),claim=holds.get(node);
      if(claim&&claim.id!==c.id){distance=0;c.speed=0;}
      else {distance-=end;c.edge=plan.edge;c.dir=plan.dir;c.s=c.dir>0?0:c.edge.length;c.plan=null;transitions++;}
    }
    c.s=clamp(c.s+distance*c.dir,0,c.edge.length);
    const p=pos(c),delta=wrap(p.heading-c.heading);c.turn=clamp(delta*2,-.5,.5);c.heading=wrap(c.heading+clamp(delta,-dt*1.65,dt*1.65));c.x=p.x;c.z=p.z;c.y=p.y;c.pitch=p.pitch;
   }
  }
  function visible(x,z,radius=210,limit=10){return cars.filter(c=>Math.hypot(c.x-x,c.z-z)<radius).sort((a,b)=>(a.x-x)**2+(a.z-z)**2-((b.x-x)**2+(b.z-z)**2)).slice(0,limit);}
  // Return oriented capsule collision contacts; integration uses existing impact physics.
  function contacts(x,z,y=0,radius=8){return cars.filter(c=>Math.hypot(c.x-x,c.z-z)<radius+c.length*.5&&Math.abs(c.y-y)<2.7).map(c=>({kind:'traffic',x:c.x,z:c.z,heading:c.heading,r:c.width*.5,length:c.length,speed:c.speed}));}
  return {update,visible,contacts,spawn,add,cars:()=>cars,stats:()=>({cars:cars.length,transitions,spawns,clock})};
 }
 let instance,owner;
 function active(w){if(w!==owner){owner=w;instance=create(w);}return instance;}
 return {create,active,byType,locate};
})();

/* NPC mesh GPU renderer: one immutable indexed VAO per model with rigid wheel pivots. */
globalThis.RallyWorldTrafficRender=(()=>{
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 p;layout(location=1) in vec4 n;layout(location=2) in vec4 col;
 uniform mat4 vp;uniform vec4 pose;uniform vec4 hubs;uniform vec3 motion;
 out vec3 P,N,C;flat out int part;out float ao;
 vec3 rotZ(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
 void main(){int code=int(col.a*255.+.5),joint=code/32;part=code%32;vec3 v=p,nn=n.xyz;
 if(joint>0){vec3 pivot=vec3((joint%2==1?-1.:1.)*hubs.x,(joint<3?-1.:1.)*hubs.y,hubs.z);v-=pivot;
 float c=cos(motion.x),s=sin(motion.x);v.yz=mat2(c,s,-s,c)*v.yz;nn.yz=mat2(c,s,-s,c)*nn.yz;
 if(joint>2){v=rotZ(v,motion.y);nn=rotZ(nn,motion.y);}v+=pivot;}
 float cp=cos(motion.z),sp=sin(motion.z);v.yz=mat2(cp,sp,-sp,cp)*v.yz;nn.yz=mat2(cp,sp,-sp,cp)*nn.yz;
 P=rotZ(v,-pose.w)+pose.xyz;N=rotZ(nn,-pose.w);C=col.rgb;ao=n.w;gl_Position=vp*vec4(P,1.);}
 `;
 const fs=`#version 300 es
 precision highp float;
 in vec3 P,N,C;flat in int part;in float ao;uniform vec3 eye,sun,ambient,key,air;uniform vec4 weather;
 out vec4 outColor;
 void main(){vec3 v=normalize(eye-P),n=normalize(N);if(dot(n,v)<0.)n=-n;
 float ndl=max(0.,dot(sun,n)),ndv=max(0.,dot(n,v)),spec=max(0.,dot(n,normalize(sun+v)));
 vec3 color=pow(max(C,vec3(.005)),vec3(2.2));vec3 base=color*(ambient*(.58+.42*n.z)+key*ndl*.75)*ao;
 bool glossy=part==0||part==2||part==3;float rough=part==2?34.:part==3?24.:48.;
 vec3 coat=(ambient*.25+key*pow(spec,rough)*.38)*(glossy?(.19+.81*pow(1.-ndv,3.)):0.12);
 if(part==2)base=mix(base,pow(air,vec3(2.2))*.23,.28);
 if(part==9)base+=vec3(.47,.008,.003)*(weather.w>.5?2.1:.38+weather.x*.72);
 if(part==8)base+=vec3(.8,.88,1.)*weather.x*.49;
 vec3 rgb=base+coat;float fog=1.-exp(-(0.0004+.009*weather.y)*length(P-eye));rgb=mix(rgb,pow(air,vec3(2.2)),fog);
 ${'HDR_REPLACE'}outColor=vec4(rgb,1.);}
 `;
 async function load(){const ids=Object.keys(RallyWorldTraffic.byType);return Object.fromEntries(await Promise.all(ids.map(async id=>{
   const res=await fetch('assets/world-traffic/'+id+'.json');if(!res.ok)throw Error('traffic manifest '+id);const meta=await res.json(),m=meta.npc||meta;
   const packed=await fetch('assets/'+m.file);if(!packed.ok)throw Error('traffic model '+id);const raw=await packed.arrayBuffer();if(globalThis.crypto?.subtle){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join('');if(digest!==m.sha256)throw Error('traffic asset integrity '+id);}const blob=new Blob([raw]);
   const bytes=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return [id,{meta,bytes}];
  })));}
 function create(gl,world,data,opts={}){
  const traffic=RallyWorldTraffic.active(world),models=new Map(),program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs.replace('HDR_REPLACE',opts.hdr?'':'rgb=pow(max(rgb,vec3(0)),vec3(1./2.2));')]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const u=Object.fromEntries(['vp','pose','hubs','motion','eye','sun','ambient','key','air','weather'].map(n=>[n,gl.getUniformLocation(program,n)]));
  for(const [id,{meta,bytes}] of Object.entries(data)){
   const v=new DataView(bytes),nv=v.getUint32(8,true),n=v.getUint32(12,true),stride=v.getUint32(20,true);
   if(String.fromCharCode(...new Uint8Array(bytes,0,8))!=='FIRCAR01'||stride!==24||bytes.byteLength!==24+nv*stride+n*4)throw Error('invalid traffic mesh '+id);
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bytes,24,nv*stride),gl.STATIC_DRAW);
   for(const [i,size,type,offset] of [[0,3,gl.FLOAT,0],[1,4,gl.SHORT,12],[2,4,gl.UNSIGNED_BYTE,20]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,i!==0,stride,offset);}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bytes,24+nv*stride,n),gl.STATIC_DRAW);models.set(id,{vao,count:n,meta});
  }
  gl.bindVertexArray(null);
  // One inexpensive soft ground contact per visible car, aligned to road
  // grade, with separate wheel patches; no added shadow-map pass.
  const sp=gl.createProgram();
  const shadowVS=`#version 300 es
  precision highp float;
  uniform mat4 vp;uniform vec4 pose;uniform vec4 extent;out vec2 uv;
  void main(){uv=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1))*2.-1.;vec2 local=uv*extent.xy;float c=cos(pose.w),s=sin(pose.w);vec3 p=pose.xyz+vec3(c*local.x+s*local.y,-s*local.x+c*local.y,extent.z*local.y+.065);gl_Position=vp*vec4(p,1.);}`;
  const shadowFS=`#version 300 es
  precision highp float;in vec2 uv;out vec4 color;uniform vec4 extent;
  void main(){float body=exp(-pow(abs(uv.x)*2.1,4.)-pow(abs(uv.y)*1.45,4.)),w=exp(-pow((abs(uv.x)-.53)*9.,2.)-pow((abs(uv.y)-.58)*8.,2.));float a=(.42*body+.25*w)*(1.-smoothstep(.75,1.,max(abs(uv.x),abs(uv.y))));color=vec4(0.,0.,0.,a*extent.w);}`;
  for(const [kind,source] of [[gl.VERTEX_SHADER,shadowVS],[gl.FRAGMENT_SHADER,shadowFS]]){const shader=gl.createShader(kind);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(sp,shader);gl.deleteShader(shader);}
  gl.linkProgram(sp);if(!gl.getProgramParameter(sp,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(sp));
  const su={vp:gl.getUniformLocation(sp,'vp'),pose:gl.getUniformLocation(sp,'pose'),extent:gl.getUniformLocation(sp,'extent')};
  function draw(frame,vp,pass){
   if(pass!==0)return;
   const eye=frame.eye||[0,0,0],w=frame.weather||frame.worldWeather||null,cars=traffic.visible(eye[0],eye[1],opts.small?180:280,opts.small?6:12);
   if(!cars.length)return;
   gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
   gl.useProgram(sp);gl.bindVertexArray(null);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniformMatrix4fv(su.vp,false,vp);
   for(const c of cars){gl.uniform4f(su.pose,c.x,c.z,c.y,c.heading);gl.uniform4f(su.extent,c.width*.88,c.length*.64,Math.tan(c.pitch),w?(.50+.50*w.daylight):1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
   gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(program);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniformMatrix4fv(u.vp,false,vp);
   gl.uniform3fv(u.eye,eye.slice(0,3));gl.uniform3fv(u.sun,w?.lightDir||[-.5,.45,.74]);gl.uniform3fv(u.ambient,w?.ambient||[.43,.49,.55]);gl.uniform3fv(u.key,w?.key||[1.04,.96,.86]);gl.uniform3fv(u.air,w?.air||[.59,.68,.77]);
   for(const c of cars){
    const m=models.get(c.kind);if(!m)continue;
    gl.uniform4f(u.pose,c.x,c.z,c.y+.035,c.heading);gl.uniform4f(u.hubs,m.meta.track,m.meta.half,m.meta.radius,0);gl.uniform3f(u.motion,c.roll%(2*Math.PI),-c.turn,c.pitch);
    gl.uniform4f(u.weather,w?.lamps||0,w?.fog||0,w?.rain||0,c.brake?1:0);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);
   }
   gl.bindVertexArray(null);
  }
  return {draw,traffic};
 }
 return {load,create};
})();

var RallyStage=(()=>{
 const catalogue=[{"id":"ouninpohja","name":"Ouninpohja","event":"Rally Finland","country":"Finland","surface":"Fast gravel","condition":"Summer daylight","summary":"Thread a chain of blind crests in the Finnish forest, pass a yellow farmhouse and brake for the farm junction.","length":2160,"typ":"fin","grip":0.78,"rain":false,"marks":[[170,"First flying crest"],[565,"Yellow house crest"],[1207,"Farm junction"]],"preview":415,"palette":[[0.86,0.8,0.64],[0.43,0.53,0.26],[0.7,0.79,0.82],[0.28,0.49,0.68],[0.87,0.88,0.76]],"pack":"ouninpohja-b84de2abe3fcfb.bin.gz","sha":"b84de2abe3fcfb8e38baac8b73dab47a64438ffc9f174f817b30d0ef3c774716","path":"59.4,52.5 59.4,52.1 59.4,51.6 59.4,51.2 59.4,50.8 59.4,50.4 59.5,49.9 59.7,49.5 59.8,49.1 60.0,48.7 60.2,48.3 60.3,47.9 60.4,47.5 60.5,47.1 60.5,46.7 60.4,46.2 60.3,45.8 60.3,45.4 60.2,45.0 60.2,44.5 60.3,44.1 60.4,43.7 60.6,43.3 60.7,42.9 60.8,42.5 60.9,42.0 60.8,41.6 60.7,41.2 60.5,40.8 60.3,40.5 60.1,40.1 59.9,39.7 59.7,39.3 59.6,38.9 59.6,38.5 59.6,38.0 59.6,37.6 59.6,37.2 59.7,36.7 59.9,36.3 60.1,36.0 60.4,35.7 60.7,35.4 61.1,35.2 61.4,34.9 61.8,34.6 62.1,34.4 62.4,34.0 62.6,33.6 62.7,33.2 62.8,32.8 62.9,32.4 63.0,32.0 63.1,31.6 63.1,31.1 63.0,30.7 62.9,30.3 62.7,29.9 62.5,29.5 62.3,29.1 62.2,28.7 62.2,28.3 62.2,27.9 62.4,27.5 62.6,27.1 62.8,26.7 63.0,26.3 63.1,25.9 63.0,25.5 62.7,25.2 62.4,24.8 62.2,24.5 61.9,24.2 61.6,23.9 61.4,23.5 61.3,23.1 61.2,22.7 61.2,22.2 61.3,21.8 61.3,21.4 61.3,20.9 61.4,20.5 61.4,20.1 61.3,19.7 61.1,19.3 60.9,18.9 60.6,18.6 60.2,18.3 59.9,18.1 59.6,17.8 59.3,17.5 59.0,17.2 58.8,16.8 58.7,16.4 58.6,16.0 58.6,15.5 58.7,15.1 58.9,14.7 59.1,14.3 59.2,13.9 59.3,13.5 59.4,13.1 59.4,12.6 59.3,12.2 59.2,11.8 59.0,11.4 58.8,11.1 58.5,10.7 58.3,10.3 58.1,10.0 57.8,9.6 57.6,9.3 57.4,8.9 57.2,8.5 57.1,8.1 57.0,7.6 57.0,7.2 57.0,6.8 56.9,6.4 56.9,5.9 56.9,5.5","zones":[],"geometryVertices":269748,"instances":26482,"props":{"wrapped bales":7,"chevrons":1,"spectators":55,"gates":2,"buildings":2}},{"id":"fafe","name":"Fafe","event":"Rally de Portugal","country":"Portugal","surface":"Gravel / tarmac link","condition":"Sunny and dry","summary":"Drop from open scrubland onto the dark tarmac link at Confurco, then crest into the crowd-lined Fafe finish.","length":1880,"typ":"por","grip":0.73,"rain":false,"marks":[[786,"Confurco tarmac link"],[1763,"Pedra Sentada finish jump"]],"preview":1600,"palette":[[0.75,0.53,0.33],[0.52,0.48,0.23],[0.8,0.78,0.65],[0.28,0.54,0.77],[0.94,0.86,0.64]],"pack":"fafe-6882c63a6800fc.bin.gz","sha":"6882c63a6800fc3f78269ec79652ef3fc632aa21c8fec4bea272686f05f622e4","path":"62.4,52.5 62.4,52.0 62.4,51.5 62.4,51.0 62.4,50.5 62.4,49.9 62.4,49.4 62.2,48.9 62.0,48.5 61.7,48.1 61.4,47.7 61.1,47.3 60.7,46.9 60.5,46.4 60.3,46.0 60.2,45.4 60.3,44.9 60.3,44.4 60.4,43.9 60.5,43.4 60.5,42.9 60.6,42.4 60.8,41.9 61.0,41.5 61.4,41.1 61.8,40.8 62.2,40.5 62.6,40.2 63.1,39.9 63.4,39.6 63.6,39.1 63.8,38.6 63.8,38.1 63.8,37.6 63.7,37.1 63.7,36.6 63.7,36.1 63.6,35.6 63.3,35.1 63.0,34.7 62.7,34.3 62.3,34.0 62.0,33.6 61.8,33.1 61.7,32.6 61.9,32.1 62.1,31.7 62.3,31.2 62.5,30.7 62.6,30.2 62.7,29.7 62.8,29.2 62.8,28.7 62.8,28.2 62.8,27.7 62.8,27.2 62.6,26.7 62.3,26.3 61.9,26.0 61.4,25.8 60.9,25.6 60.5,25.4 60.0,25.2 59.5,25.0 59.1,24.8 58.7,24.4 58.4,24.0 58.2,23.5 58.0,23.1 57.8,22.6 57.7,22.1 57.6,21.6 57.6,21.1 57.7,20.6 57.9,20.1 58.1,19.6 58.3,19.2 58.5,18.7 58.6,18.2 58.7,17.7 58.6,17.2 58.4,16.7 58.2,16.3 57.9,15.8 57.6,15.4 57.3,15.0 57.1,14.5 56.8,14.1 56.7,13.6 56.6,13.1 56.6,12.6 56.6,12.1 56.6,11.6 56.7,11.1 56.8,10.6 56.9,10.0 56.9,9.5 56.8,9.0 56.7,8.5 56.6,8.0 56.5,7.5 56.4,7.0 56.4,6.5 56.3,6.0 56.2,5.5","zones":[[735,856,6]],"geometryVertices":236484,"instances":25387,"props":{"guardrail metres":68,"chevrons":1,"ridge turbines":9,"spectators":1236,"jump boards":12,"gates":2,"boulders":125}},{"id":"monte-lerno","name":"Monte Lerno","event":"Rally d’Italia Sardegna","country":"Italy","surface":"Rocky gravel","condition":"Dry and dusty","summary":"Pick a line through jagged granite and low Mediterranean scrub. Micky’s Jump hides its landing beyond the brow.","length":2050,"typ":"sar","grip":0.68,"rain":false,"marks":[[825,"Micky’s Jump"],[1508,"Rock-cut hairpin"]],"preview":655,"palette":[[0.72,0.53,0.41],[0.47,0.43,0.26],[0.8,0.72,0.6],[0.34,0.61,0.77],[0.93,0.81,0.6]],"pack":"monte-lerno-88ae04a80a3d0e.bin.gz","sha":"88ae04a80a3d0ed545df9cddff13b3ef55836e70de005cb6a6bc6f00b80a1f72","path":"56.0,52.5 56.0,52.0 56.0,51.5 56.0,51.0 56.0,50.4 56.0,49.9 56.2,49.4 56.4,49.0 56.7,48.6 57.0,48.2 57.3,47.7 57.6,47.3 57.8,46.9 57.9,46.3 57.8,45.8 57.6,45.4 57.4,44.9 57.3,44.4 57.2,43.9 57.3,43.4 57.6,43.0 57.9,42.5 58.2,42.1 58.5,41.7 58.8,41.3 59.3,41.1 59.8,41.0 60.3,41.0 60.8,41.0 61.3,41.0 61.8,40.8 62.1,40.4 62.2,39.9 62.2,39.4 62.3,38.8 62.3,38.3 62.3,37.8 62.4,37.3 62.7,36.9 63.1,36.6 63.6,36.3 63.9,35.9 64.0,35.4 64.0,34.9 63.9,34.4 63.9,33.9 63.8,33.4 63.8,32.9 63.8,32.4 63.7,31.9 63.7,31.4 63.5,30.9 63.2,30.4 62.8,30.1 62.4,29.9 61.9,29.6 61.5,29.4 61.1,29.0 60.9,28.6 60.8,28.1 60.9,27.6 61.1,27.1 61.2,26.6 61.3,26.1 61.5,25.6 61.8,25.1 62.1,24.8 62.5,24.5 62.9,24.2 63.4,23.9 63.7,23.5 63.9,23.0 63.8,22.5 63.7,22.0 63.5,21.5 63.4,21.1 63.2,20.6 63.0,20.1 62.7,19.7 62.3,19.4 61.8,19.2 61.4,18.9 60.9,18.7 60.5,18.4 60.3,17.9 60.5,17.5 60.8,17.1 61.1,16.7 61.4,16.3 61.7,15.9 62.1,15.4 62.2,15.0 62.1,14.5 61.8,14.1 61.5,13.7 61.1,13.4 60.7,13.0 60.4,12.6 60.1,12.2 60.0,11.7 59.9,11.2 59.9,10.7 60.0,10.1 60.0,9.6 60.0,9.1 60.0,8.6 60.0,8.1 59.9,7.6 59.7,7.1 59.4,6.7 59.0,6.4 58.6,6.1 58.2,5.8 57.8,5.5","zones":[],"geometryVertices":269500,"instances":27301,"props":{"fire lookout":1,"dry wall metres":120,"spectators":88,"chevrons":1,"gates":2,"boulders":560}},{"id":"turini-entrevaux","name":"Col de Turini / Entrevaux","event":"Rallye Monte-Carlo","country":"France","surface":"Tarmac / patchy ice","condition":"Alpine night","summary":"Climb stacked switchbacks in the headlights. Long shaded strips of ice cut the grip between clear asphalt stretches.","length":1960,"typ":"alp","grip":0.94,"rain":false,"marks":[[284,"First switchback"],[735,"Shaded ice"],[1555,"Summit approach"]],"preview":175,"palette":[[0.57,0.58,0.59],[0.39,0.47,0.42],[0.14,0.18,0.25],[0.055,0.09,0.17],[0.25,0.3,0.37]],"pack":"turini-entrevaux-9bca27817a15aa.bin.gz","sha":"9bca27817a15aa0231d3c6d3753dde86502a9852b70a62f567870fd24fdf13f7","path":"39.3,52.5 39.2,51.4 39.2,50.4 39.2,49.3 39.3,48.3 39.4,47.3 39.7,46.2 40.1,45.3 40.6,44.4 41.2,43.5 41.7,42.6 42.3,41.7 42.8,40.8 43.3,39.8 43.8,38.9 44.5,38.1 45.5,38.0 46.1,38.8 46.3,39.8 46.4,40.9 46.5,41.9 46.6,43.0 46.8,44.0 46.9,45.0 47.0,46.1 47.1,47.1 47.2,48.2 47.4,49.2 48.2,49.8 49.2,49.6 49.8,48.7 50.3,47.8 50.8,46.8 51.2,45.9 51.7,45.0 52.2,44.0 52.7,43.1 53.2,42.2 53.7,41.3 54.2,40.3 54.9,39.5 55.9,39.4 56.6,40.1 57.0,41.1 57.2,42.1 57.5,43.1 57.9,44.1 58.2,45.1 58.5,46.1 58.7,47.1 59.0,48.1 59.4,49.1 60.0,49.9 61.0,50.2 62.0,50.0 62.9,49.5 63.8,48.9 64.7,48.3 65.5,47.7 66.3,47.0 67.0,46.2 67.4,45.2 67.7,44.2 68.0,43.2 68.3,42.2 68.6,41.2 68.9,40.2 69.2,39.2 69.7,38.2 70.4,37.5 71.4,37.1 72.4,37.0 73.5,36.9 74.5,36.9 75.6,36.8 76.6,36.7 77.7,36.5 78.6,36.0 79.3,35.2 79.6,34.2 79.8,33.2 80.0,32.1 80.1,31.1 80.2,30.1 80.3,29.0 80.4,28.0 80.4,26.9 80.2,25.9 79.8,24.9 79.3,24.0 78.7,23.1 78.1,22.2 77.6,21.3 77.3,20.3 77.3,19.3 77.5,18.2 78.0,17.3 78.5,16.4 79.0,15.5 79.5,14.6 80.0,13.6 80.5,12.7 80.7,11.7 80.8,10.6 80.6,9.6 80.4,8.5 80.1,7.5 79.8,6.5 79.6,5.5","zones":[[122,170,6],[425,489,8],[660,815,10],[1100,1200,12],[1482,1559,10],[1735,1842,10]],"geometryVertices":316504,"instances":10483,"props":{"guardrail metres":1336,"dry wall metres":348,"spectators":130,"flares":3,"gates":2,"buildings":6}},{"id":"vargasen","name":"Vargåsen","event":"Rally Sweden","country":"Sweden","surface":"Packed snow / ice","condition":"Winter daylight","summary":"Follow the dark studded ruts between ploughed banks and snow-dusted spruce. Colin’s Crest rises over an open glade.","length":2240,"typ":"swe","grip":0.57,"rain":false,"marks":[[360,"Winter sweep"],[985,"Colin’s Crest"],[1815,"Last rise"]],"preview":812,"palette":[[0.89,0.92,0.95],[0.76,0.83,0.87],[0.73,0.81,0.88],[0.35,0.54,0.7],[0.88,0.92,0.96]],"pack":"vargasen-7bf9a75311c966.bin.gz","sha":"7bf9a75311c966decc412b0b8756be190690c933d33ec9eab5c987d3ddb02310","path":"64.4,52.5 64.5,52.1 64.5,51.7 64.5,51.2 64.5,50.8 64.4,50.4 64.3,50.0 64.2,49.6 64.0,49.2 63.8,48.8 63.6,48.5 63.3,48.2 63.0,47.9 62.7,47.6 62.4,47.3 62.1,47.0 61.8,46.6 61.6,46.3 61.3,45.9 61.2,45.6 61.0,45.2 60.9,44.7 60.9,44.3 60.8,43.9 60.8,43.5 60.7,43.1 60.6,42.7 60.6,42.2 60.6,41.8 60.7,41.4 60.8,41.0 61.0,40.6 61.1,40.2 61.3,39.8 61.6,39.5 61.8,39.1 61.9,38.7 62.1,38.3 62.3,37.9 62.3,37.5 62.3,37.1 62.3,36.7 62.2,36.3 62.0,35.9 61.9,35.5 61.7,35.1 61.5,34.7 61.4,34.3 61.2,33.9 61.0,33.5 60.9,33.1 60.8,32.7 60.7,32.3 60.8,31.9 60.9,31.5 61.0,31.1 61.1,30.7 61.2,30.2 61.4,29.8 61.5,29.4 61.6,29.0 61.7,28.6 61.8,28.2 61.8,27.8 61.7,27.4 61.7,27.0 61.5,26.6 61.4,26.1 61.3,25.7 61.2,25.3 61.0,24.9 60.8,24.6 60.6,24.2 60.3,23.9 60.0,23.7 59.6,23.4 59.2,23.2 58.9,23.0 58.5,22.8 58.1,22.6 57.7,22.4 57.4,22.2 57.1,21.9 56.8,21.6 56.5,21.3 56.4,20.9 56.2,20.5 56.0,20.1 55.9,19.7 55.7,19.3 55.6,18.9 55.5,18.5 55.5,18.1 55.6,17.6 55.8,17.3 56.0,16.9 56.2,16.5 56.5,16.2 56.7,15.9 57.0,15.5 57.2,15.2 57.4,14.8 57.6,14.4 57.7,14.0 57.7,13.6 57.7,13.2 57.7,12.7 57.6,12.3 57.5,11.9 57.5,11.5 57.4,11.1 57.3,10.7 57.3,10.2 57.3,9.8 57.4,9.4 57.5,9.0 57.6,8.6 57.8,8.2 57.9,7.8 58.1,7.4 58.3,7.0 58.5,6.7 58.6,6.3 58.8,5.9 59.0,5.5","zones":[[398,477,8],[1134,1225,10]],"geometryVertices":359352,"instances":13950,"props":{"spectators":387,"gates":2}},{"id":"panzerplatte","name":"Panzerplatte","event":"Rallye Deutschland","country":"Germany","surface":"Tarmac","condition":"Overcast","summary":"Brake on the continuous weathered asphalt for square junctions. Rough hinkelsteins mark the edges and resurfaced stretches change the grip.","length":2000,"typ":"ger","grip":0.84,"rain":false,"marks":[[360,"Tarmac junction"],[817,"Right junction"],[1380,"Stone-lined cut"]],"preview":220,"palette":[[0.57,0.55,0.48],[0.44,0.48,0.29],[0.61,0.68,0.71],[0.43,0.53,0.61],[0.75,0.76,0.73]],"pack":"panzerplatte-0f7188b598981b.bin.gz","sha":"0f7188b598981bccaeb1108201de81975a2f99e6e64021deb2098b244180eb5c","path":"54.3,52.5 54.2,51.8 54.2,51.1 54.1,50.4 54.1,49.8 54.1,49.1 54.1,48.4 54.1,47.7 54.1,47.0 54.4,46.4 54.7,45.8 55.0,45.1 55.3,44.5 55.6,43.9 55.9,43.3 56.2,42.7 56.5,42.1 56.8,41.4 57.1,40.8 57.4,40.2 57.4,39.5 57.0,39.0 56.4,38.7 55.7,38.4 55.1,38.1 54.5,37.8 53.9,37.4 53.3,37.1 52.7,36.8 52.1,36.5 51.4,36.2 50.8,35.9 50.2,35.6 49.6,35.4 49.0,35.0 48.6,34.5 48.7,33.8 49.0,33.2 49.3,32.5 49.5,31.9 49.8,31.3 50.1,30.6 50.4,30.0 50.7,29.4 51.0,28.8 51.4,28.3 52.1,28.1 52.7,28.3 53.4,28.5 54.0,28.8 54.6,29.1 55.2,29.4 55.9,29.7 56.5,30.0 57.1,30.3 57.8,30.5 58.4,30.3 58.8,29.7 59.1,29.1 59.4,28.5 59.8,27.9 60.1,27.3 60.4,26.7 60.7,26.1 61.0,25.4 61.5,24.9 62.1,24.7 62.8,24.8 63.5,24.9 64.1,25.0 64.8,25.2 65.5,25.3 66.1,25.5 66.8,25.6 67.5,25.8 68.2,26.0 68.8,26.1 69.4,25.8 69.8,25.2 70.0,24.6 70.2,23.9 70.4,23.3 70.6,22.6 70.8,21.9 71.0,21.3 71.1,20.6 71.3,19.9 71.4,19.3 71.2,18.6 70.7,18.1 70.1,17.7 69.6,17.3 69.0,16.9 68.4,16.5 67.9,16.1 67.3,15.7 66.8,15.3 66.6,14.6 66.7,14.0 67.1,13.3 67.4,12.7 67.7,12.1 68.0,11.5 68.3,10.9 68.6,10.3 68.7,9.6 68.7,8.9 68.7,8.2 68.6,7.5 68.5,6.9 68.4,6.2 68.3,5.5","zones":[[562,736,7],[1272,1360,6],[1683,1814,9]],"geometryVertices":244320,"instances":16277,"props":{"chevrons":9,"gates":2,"hinkelsteins":229}},{"id":"sweet-lamb","name":"Sweet Lamb","event":"Rally GB","country":"Wales","surface":"Wet gravel","condition":"Rain and low cloud","summary":"Dive into the open bowl, cross a shallow splash and climb back through a wet, heather-lined Welsh hillside.","length":1800,"typ":"wal","grip":0.64,"rain":true,"marks":[[620,"Bowl jump"],[840,"Water splash"],[1254,"Moorland climb"]],"preview":525,"palette":[[0.49,0.4,0.32],[0.46,0.47,0.28],[0.51,0.59,0.63],[0.41,0.49,0.55],[0.66,0.69,0.69]],"pack":"sweet-lamb-33945f25ff1fa8.bin.gz","sha":"33945f25ff1fa8797add2bb41994a72d3213bfb3fd613b90160e59ac31be7749","path":"58.5,52.5 58.5,51.9 58.6,51.4 58.6,50.8 58.6,50.2 58.5,49.7 58.4,49.1 58.1,48.6 57.8,48.1 57.6,47.6 57.3,47.1 57.0,46.6 56.8,46.1 56.7,45.6 56.8,45.0 57.0,44.5 57.2,44.0 57.5,43.5 57.7,42.9 57.9,42.4 57.9,41.8 57.7,41.3 57.5,40.8 57.2,40.3 56.9,39.8 56.7,39.3 56.6,38.7 56.6,38.1 56.7,37.6 57.0,37.1 57.3,36.6 57.7,36.2 58.0,35.7 58.4,35.3 58.8,34.9 59.3,34.6 59.8,34.4 60.4,34.3 60.9,34.1 61.5,33.9 62.0,33.7 62.4,33.3 62.5,32.8 62.4,32.2 62.1,31.7 61.9,31.2 61.7,30.7 61.5,30.1 61.5,29.6 61.7,29.0 61.9,28.5 62.3,28.1 62.7,27.6 63.0,27.2 63.3,26.7 63.5,26.2 63.4,25.6 63.1,25.1 62.8,24.6 62.5,24.2 62.2,23.7 61.9,23.2 61.4,22.9 61.0,22.5 60.4,22.3 59.9,22.2 59.3,22.1 58.8,21.9 58.3,21.7 57.8,21.4 57.4,21.0 57.1,20.5 56.9,20.0 56.8,19.4 56.7,18.9 56.6,18.3 56.5,17.8 56.5,17.2 56.6,16.6 56.8,16.1 57.2,15.7 57.5,15.2 57.9,14.8 58.4,14.4 58.8,14.0 59.1,13.6 59.3,13.0 59.3,12.5 59.2,11.9 58.9,11.4 58.7,10.9 58.4,10.4 58.2,9.9 57.9,9.4 57.7,8.8 57.7,8.3 57.7,7.7 57.8,7.2 57.9,6.6 58.0,6.0 58.2,5.5","zones":[[814,858,7]],"geometryVertices":225616,"instances":25028,"props":{"spectators":144,"footbridge":1,"gates":2,"buildings":1}}];
 const fir={id:"fir-pass",name:"Fir Pass",event:"Original forest stage",country:"Fir Pass",condition:"Rain",surface:"Wet tarmac",summary:"The original wet forest run. Thread the narrow switchbacks in one uninterrupted stage.",length:1850,typ:"fir",path:"56.8,52.5 56.7,52.0 56.7,51.5 56.6,51.0 56.5,50.5 56.5,50.0 56.5,49.5 56.5,49.0 56.5,48.5 56.7,48.0 57.0,47.5 57.2,47.1 57.3,46.6 57.4,46.1 57.5,45.6 57.5,45.0 57.4,44.5 57.5,44.0 57.6,43.5 57.7,43.0 57.8,42.5 57.9,42.0 58.1,41.5 58.3,41.1 58.5,40.6 58.7,40.2 59.0,39.7 59.1,39.2 59.2,38.7 59.3,38.2 59.3,37.7 59.3,37.2 59.4,36.7 59.5,36.2 59.5,35.7 59.6,35.2 59.6,34.7 59.6,34.2 59.7,33.7 59.9,33.2 60.2,32.8 60.5,32.4 60.9,32.1 61.4,31.8 61.7,31.5 62.0,31.0 62.2,30.6 62.2,30.0 62.1,29.5 61.9,29.1 61.6,28.7 61.3,28.3 61.0,27.9 60.7,27.5 60.4,27.0 60.3,26.5 60.3,26.0 60.4,25.5 60.5,25.0 60.6,24.5 60.7,24.0 60.8,23.5 60.9,23.0 61.1,22.5 61.3,22.1 61.7,21.7 62.1,21.5 62.6,21.2 63.0,20.9 63.3,20.6 63.5,20.1 63.5,19.6 63.4,19.1 63.2,18.6 62.9,18.2 62.6,17.8 62.2,17.5 61.9,17.1 61.7,16.6 61.6,16.1 61.7,15.6 61.9,15.1 62.1,14.7 62.3,14.2 62.4,13.7 62.5,13.2 62.4,12.7 62.3,12.2 62.1,11.7 61.9,11.2 61.6,10.8 61.4,10.3 61.1,9.9 61.0,9.4 60.8,8.9 60.8,8.4 61.0,7.9 61.2,7.5 61.6,7.1 62.0,6.8 62.3,6.4 62.6,6.0 62.8,5.5"};
 const all=[fir,...catalogue], files=new Set(["earth.raw","grove.raw","course.json","ranges.json","grove.json"]);
 function find(id){return all.find(x=>x.id===id)||fir}
 function active(){return find(typeof location!=="undefined"?new URLSearchParams(location.search).get("stage"):null)}
 function parse(buffer,stage){
  const head=new Uint8Array(buffer,0,Math.min(20,buffer.byteLength));
  if(head.length<20||String.fromCharCode(...head.subarray(0,8))!=="FIRTOUR1")throw Error("Stage pack header is invalid");
  const dv=new DataView(buffer),n=dv.getUint32(8,true),g=dv.getUint32(12,true),t=dv.getUint32(16,true),at=20+n;
  if(n>500000||g%192||t%48||g>40000000||t>9000000||at+g+t!==buffer.byteLength)throw Error("Stage pack is incomplete");
  const {course,ranges,groups}=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n)));
  if(course.stage?.id!==stage.id||course.length!==stage.length||course.road?.length<course.length+100||course.demo?.length!==601||
     !Array.isArray(ranges)||ranges.some(x=>x[1]<0||x[2]<0||x[3]<x[2]||(x[1]+x[3])*48>g)||
     groups?.length!==19||groups.reduce((a,b)=>a+b,0)*48!==t)throw Error("Stage pack index does not match this stage");
  // The original immutable German geometry pack predates the asphalt finish.
  // The catalogue is authoritative for the roadbook labels only. Keep its
  // authored route, friction zones, palettes, collisions, and scenery intact.
  if(stage.id==="panzerplatte")Object.assign(course.stage,{surface:stage.surface,summary:stage.summary,marks:stage.marks});
  const earth=buffer.slice(at,at+g);
  orientTurnBoards(course.road,ranges,new Float32Array(earth));
  return {"course.json":course,"ranges.json":ranges,"grove.json":groups,"earth.raw":earth,"grove.raw":buffer.slice(at+g)};
 }
 // Interpret the authenticated scenery in the driver's frame once, before GPU
 // upload. Existing packs include manually mirrored junctions; future artists
 // can rotate the physical plate without changing which way its paint points.
 function orientTurnBoards(road,ranges,p){
  for(const [station,first,paved,total] of ranges){
   for(let i=(first+paved)*12,lim=(first+total)*12;i<lim;i+=48){
    if(p[i+11]!==34)continue; // only the front face of a directional board
    const x=(p[i]+p[i+12])*.5,y=(p[i+1]+p[i+13])*.5,mid=Math.round(station)+50;
    let at=mid,best=Infinity;
    // A 24 m scenery cell identifies this branch even on stacked switchbacks.
    for(let j=Math.max(0,mid-14);j<=Math.min(road.length-1,mid+14);j++){
     const d=(road[j][0]-x)**2+(road[j][1]-y)**2;if(d<best){best=d;at=j;}
    }
    const a=road[Math.max(0,at-16)],m=road[at],b=road[Math.min(road.length-1,at+16)];
    const dx=m[0]-a[0],dy=m[1]-a[1];
    // With +Z up, (dy,-dx) is right when approaching along (dx,dy).
    const turn=dy*(b[0]-m[0])-dx*(b[1]-m[1]);
    const edge=dy*(p[i+12]-p[i])-dx*(p[i+13]-p[i+1]);
    if(Math.abs(turn)<1e-4||Math.abs(edge)<1e-4)continue;
    const u0=turn*edge>0?0:1;
    p[i+6]=p[i+42]=u0;p[i+18]=p[i+30]=1-u0;
   }
  }
 }
 async function fetchPack(stage){
  const r=await fetch("assets/stage-tour/"+stage.pack);if(!r.ok)throw Error(stage.name+" stage could not load");
  const b=await r.arrayBuffer();
  if(globalThis.crypto?.subtle){const a=new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256",b)),h=Array.from(a,x=>x.toString(16).padStart(2,"0")).join("");if(h!==stage.sha)throw Error("Stage file failed its integrity check. Reload to retry.")}
  return parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),stage)
 }
 function surface(stage,d){
  if(stage?.world)return stage.worldMaterial||{grip:.99,rough:.06};if(!stage)return {grip:1,rough:0};let mix=0;
  for(const [a,b,f] of stage.zones||[]){const st=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};mix=Math.max(mix,st((d-a)/f)*st((b-d)/f))}
  const variant={por:.95,alp:.39,ger:.96,wal:.47,swe:.42}[stage.typ]||stage.grip;
  return {grip:stage.grip+(variant-stage.grip)*mix,rough:({fin:.65,por:.65,sar:1,swe:.24,ger:.20,wal:.66,alp:.16}[stage.typ]||0)*(1-.36*mix)}
 }
 // Geometry and authored surface blends, not speed or grip alone, determine road texture.
 // This is purely a read of the road. No extra force, random bump or change to traction.
 function roadFeelProfile(car,speed,mat){
  if(car.c.world)return RallyWorld.roadFeel(car,speed);const c=car.c,d=car.d,stage=c.stage,k=stage?.typ||"fir",surfaceMat=mat||surface(stage,d);
  const sat=x=>Math.max(0,Math.min(1,x)),ground=car.airborne?0:1;
  // Presence of a paved surface is independent from its grip (wet tarmac and ice can both be smooth).
  // A light tyre hum on smooth pavement; exposed stone and loose gravel stay stronger.
  const paved=.105,loose=.14+.85*surfaceMat.rough,shoulder=sat(car.off||0);
  let texture=paved;
  if(k==="por"){
   const gravel=sat((.95-surfaceMat.grip)/(.95-.73));
   texture=paved+(.70-paved)*gravel;
  }else if(k==="ger"){
   // Smooth old and resurfaced asphalt; real road relief still provides bumps.
   texture=paved;
  }else if(k==="swe"){
   // Polished ice has little grain; the studded, packed-snow ruts have more.
   texture=.16+.31*sat((surfaceMat.grip-.42)/(.57-.42));
  }else if(k!=="fir"&&k!=="alp")texture=loose;
  texture=sat(texture+(1-texture)*shoulder);
  const moving=sat(Math.abs(speed)/16)*ground,rows=c.road;
  let relief=0;
  if(moving&&rows?.length>14){
   const s=d+50,i=Math.floor(s),f=s-i;
   if(i>=6&&i+7<rows.length){
    const z=n=>rows[i+n][2]+(rows[i+n+1][2]-rows[i+n][2])*f;
    // Difference of chord errors at 3/6 m: regular grades AND broad constant
    // curvature cancel. Retains signed local heaves/depressions (in metres).
    relief=(6*z(0)-4*(z(-3)+z(3))+z(-6)+z(6))*.125;
   }
  }
  const bump=ground*sat(Math.max(0,Math.abs(relief)-.0065)/.021*Math.min(1.42,Math.abs(speed)/22));
  const joint=0; // No periodic road-slab seam on the continuous tarmac.
  return {texture,bump,joint,visual:ground*Math.min(1,.085+.915*texture+.65*bump),
   lift:moving*(Math.sign(relief)*.008*bump+.0035*joint)};
 }
 // Vertical speed is integrated in world space; only sufficient speed over convex relief can lift the car.
 // Recovery/reset wipes every extra degree of freedom; an ordinary slow crest stays grounded.
 function suspension(car,dt){
  if(!dt)return;
  const road=car.c.road,at=d=>{if(car.c.world)return RallyWorld.point(car.c,d,car.lat)[2];const i=Math.max(0,Math.min(road.length-2,Math.floor(d+50))),f=Math.max(0,Math.min(1,d+50-i));return road[i][2]+(road[i+1][2]-road[i][2])*f};
  const center=at(car.d),y=center+supportFloor(car),ym=at(car.d-2),yp=at(car.d+2),slope=(yp-ym)/4,curve=(yp+ym-2*center)/4,g=9.81;
  const groundV=car.vel*slope,previousGround=car.lastGroundY??y,basePitch=Math.atan((at(car.d+1.24)-at(car.d-1.24))/2.48)+car.grade+car.pitch*.62;
  car.lastGroundY=y;
  // Sprung-mass compression and damped rebound, separate from a collision.
  car.bumpV=(car.bumpV||0)+dt*(-208*(car.bump||0)-16*(car.bumpV||0));
  car.bump=Math.max(-.045,Math.min(.23,(car.bump||0)+car.bumpV*dt));
  if(car.bump>=.23&&car.bumpV>0)car.bumpV=0;
  car.landingShake=(car.landingShake||0)*Math.exp(-dt*12);
  if(car.airWorld==null){car.airWorld=y;car.airV=groundV;car.air=0;car.airborne=false;return}
  if(!car.airborne){
   car.airTrim=(car.airTrim||0)*Math.exp(-dt*10);
   // No positive road reaction is possible once normal acceleration requires
   // more than gravity. A slow car follows the same crest with all wheels down.
   const load=g+car.vel*car.vel*curve;
   if(car.vel>8&&car.off<.6&&load<-.95){
    car.airborne=true;car.airTime=0;car.airV=groundV;car.airWorld=y;car.air=0;
    car.airPitch=basePitch;
    car.airPitchV=Math.max(-.32,Math.min(.18,curve*car.vel*.65));
   }else{car.airWorld=y;car.airV=groundV;car.air=0}
   return;
  }
  // The flight trajectory is world-space ballistic, not glued to a moving road
  // height or capped in metres. The body preserves its launch pitch/momentum.
  const oldY=car.airWorld,oldV=car.airV,next=oldY+oldV*dt-.5*g*dt*dt;
  car.airV=oldV-g*dt;car.airTime+=dt;
  car.airPitch+=car.airPitchV*dt;car.airPitchV*=Math.exp(-dt*.35);
  car.airTrim=Math.max(-.7,Math.min(.7,car.airPitch-basePitch));
  const roadVelocity=(y-previousGround)/dt;
  if(next<=y&&car.airV<roadVelocity&&car.airTime>.025){
   // Solve for the first road intersection within the simulation step.
   const gap=Math.max(0,oldY-previousGround),rel=oldV-roadVelocity;
   const touch=Math.max(0,Math.min(dt,(rel+Math.sqrt(Math.max(0,rel*rel+2*g*gap)))/g));
   const impact=Math.max(0,roadVelocity-(oldV-g*touch));
   car.lastLanding=impact;car.lastLandingTime=car.t;
   if(impact>.55&&car.airTime>.065){car.landingCount=(car.landingCount||0)+1;car.landingShake=Math.min(1,.14*impact);}
   car.bump=Math.min(.14,.016*impact);car.bumpV=Math.min(2.1,.36*impact);
   car.airborne=false;car.air=0;car.airWorld=y;car.airV=groundV;
  }else{car.airWorld=next;car.air=Math.max(0,next-y)}
 }
 function inSight(row,x,reach){if(row.length<8)return Math.abs(row[0]-x.s)<reach;
  // Keep visible adjacent hillside/switchback terrain even when it is far along the road.
  let px=x.eye[0],py=x.eye[1];if(Math.abs(row[0]-x.s)<reach)return true;
  let dx=Math.max(0,row[4]-px,px-row[6]),dy=Math.max(0,row[5]-py,py-row[7]);return dx*dx+dy*dy<(reach+8)*(reach+8)}
// Built exactly once from the authored triangles. These pages never choose a
// replacement heightfield. The same vertices and indices describe a ridge
// from the first visible pixel right up to the verge (including Fir Pass).
// The stage packs' 4 m shoulder underlay was originally hidden by a photo
// beyond 101 m. The nearest-road projection has Voronoi seams on the outer
// hills. Condition that off-course grid ONCE, in world space, before upload.
// No draw-time morphs; all road samples, roadside geometry and collisions stay.
const preparedBackdrops=new WeakSet();
// Sample the same two triangles per quad as the renderer. At the shoulder
// seam the visible surface is the higher of the ribbon and the hillside.
function indexTerrain(course,buffer){
 const p=new Float32Array(buffer), cells=new Map(), key=(x,y)=>x*65536+y;
 for(let i=0;i<p.length;i+=48){
  if(p[i+11]!==2&&p[i+11]!==1)continue;
  const x0=Math.floor(Math.min(p[i],p[i+12],p[i+24],p[i+36])/4),x1=Math.floor(Math.max(p[i],p[i+12],p[i+24],p[i+36])/4);
  const y0=Math.floor(Math.min(p[i+1],p[i+13],p[i+25],p[i+37])/4),y1=Math.floor(Math.max(p[i+1],p[i+13],p[i+25],p[i+37])/4);
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
   const k=key(x,y);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(i);
  }
 }
 course.heightAt=(x,y)=>{
  const list=cells.get(key(Math.floor(x/4),Math.floor(y/4)));
  if(!list)return;
  let top=-Infinity;
  for(const i of list)for(let j=i+12;j<=i+24;j+=12){
   const k=j+12,ax=p[j]-p[i],ay=p[j+1]-p[i+1],bx=p[k]-p[i],by=p[k+1]-p[i+1];
   const det=ax*by-ay*bx;if(Math.abs(det)<1e-8)continue;
   const dx=x-p[i],dy=y-p[i+1],u=(dx*by-dy*bx)/det,v=(dy*ax-dx*ay)/det;
   if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001)top=Math.max(top,p[i+2]+u*(p[j+2]-p[i+2])+v*(p[k+2]-p[i+2]));
  }
  if(Number.isFinite(top))return top;
 };
}
function supportFloor(car){
 const height=car.c.heightAt;
 if(!height)return 0;
 const [x,y,z,h,b,w]=ie(car.c,car.d);
 if(Math.abs(car.lat)<=w-1.25)return 0;
 const cx=x+Math.cos(h)*car.lat,cy=y-Math.sin(h)*car.lat,base=z+b*car.lat;
 const co=Math.cos(h+car.yaw),si=Math.sin(h+car.yaw);
 const grade=(ie(car.c,car.d+1.27)[2]-ie(car.c,car.d-1.27)[2])/2.54+car.grade;
 let floor=height(cx,cy)??base;
 for(const dx of [-.785,.785])for(const dy of [-1.275,1.275]){
  const ground=height(cx+dx*co+dy*si,cy-dx*si+dy*co);
  if(ground!=null)floor=Math.max(floor,ground-dx*(b+car.crossfall)-dy*grade-.09);
 }
 car.heave=Math.max(car.heave,floor-base);
 return car.heave;
}
function prepareBackdrop(a){
 if(a["course.json"]?.world)return;conditionBackdrop(a);
 RallyBarriers.prepare(a);
 if(a["earth.raw"]&&a["course.json"]&&!a["course.json"].heightAt)indexTerrain(a["course.json"],a["earth.raw"]);
 RallyBarriers.finishTerrain(a["course.json"]);
 if(a["course.json"]&&a["grove.raw"])cineSceneAssets.set(a["course.json"],Object.fromEntries(["grove.raw","grove.json","forest.json","plants.json"].map(k=>[k,a[k]])));
}
function conditionBackdrop(a){
 const asset=a["earth.raw"];
 if(!asset||!a["course.json"]?.stage||preparedBackdrops.has(asset))return;
 const p=new Float32Array(asset),g=new Float32Array(a["grove.raw"]),cell=4;
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 const isGrid=i=>p[i+11]===2&&p[i+6]>=8&&p[i+18]>=8&&p[i+30]>=8&&p[i+42]>=8;
 for(let i=0;i<p.length;i+=48)if(isGrid(i)){
  x0=Math.min(x0,p[i]);y0=Math.min(y0,p[i+1]);x1=Math.max(x1,p[i+24]);y1=Math.max(y1,p[i+25]);
 }
 if(!Number.isFinite(x0))return;
 const nx=1+Math.round((x1-x0)/cell),ny=1+Math.round((y1-y0)/cell),n=nx*ny;
 if(n>2e6||nx<2||ny<2)return;
 const Z=new Float32Array(n).fill(NaN),off=new Float32Array(n),ids=[],final=new Float32Array(n),delta=new Float32Array(n);
 const index=(x,y)=>Math.round((x-x0)/cell)+nx*Math.round((y-y0)/cell);
 for(let i=0;i<p.length;i+=48)if(isGrid(i))for(let j=i;j<i+48;j+=12){
  const k=index(p[j],p[j+1]);if(!Number.isFinite(Z[k]))ids.push(k);
  Z[k]=p[j+2];off[k]=p[j+6];
 }
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 let h=new Float32Array(Z),next=new Float32Array(Z);
 // Normalized diffusion respects cutouts and cell boundaries. Neighbouring
 // chunks sharing a vertex always receive exactly the same height and normal.
 for(let it=0;it<31;it++){
  for(const k of ids){
   if(off[k]<=14)continue;
   const x=k%nx,me=h[k],L=x?h[k-1]:NaN,R=x+1<nx?h[k+1]:NaN,D=h[k-nx],U=h[k+nx];
   let sum=me,count=1;
   if(Number.isFinite(L)){sum+=L;count++;}if(Number.isFinite(R)){sum+=R;count++;}
   if(Number.isFinite(D)){sum+=D;count++;}if(Number.isFinite(U)){sum+=U;count++;}
   next[k]=sum/count;
  }
  const swap=h;h=next;next=swap;
 }
 for(const k of ids){
  // Preserve the close slopes. Round the abrupt 106 m grid perimeter into
  // a lower ridge instead of exposing a serrated row of open grid cells.
  const w=smooth((off[k]-18)/28),rim=smooth((off[k]-58)/48);
  // World-fixed outer landforms, only outside the entire drive/verge
  // corridor. Add restrained geology-scale relief, not a noisy heightmap.
  // Existing stage roots/props are seated on the same conditioned triangles
  // later below, so no LOD morph or moving landscape is introduced.
  const type=a["course.json"].stage.typ;
  const amplitude=({fin:.62,por:1.15,sar:1.65,alp:1.42,swe:.41,ger:.77,wal:1.20})[type]||.70;
  const xx=x0+(k%nx)*cell,yy=y0+Math.floor(k/nx)*cell;
  const detail=.55*Math.sin(xx*.080+yy*.039+1.2)+.31*Math.sin(xx*.139-yy*.093+.47)+
     .18*Math.sin(xx*.035+yy*.147+2.1);
  const terrainBand=smooth((off[k]-24)/31)*(1.-.55*rim);
  final[k]=Z[k]+w*(h[k]-Z[k])-rim*(type==="alp"?10:15)+amplitude*terrainBand*detail;
  delta[k]=final[k]-Z[k];
 }
 const blend=(arr,x,y)=>{
  const fx=(x-x0)/cell,fy=(y-y0)/cell,ix=Math.floor(fx),iy=Math.floor(fy);
  if(ix<0||iy<0||ix>=nx-1||iy>=ny-1)return 0;
  const k=iy*nx+ix,u=fx-ix,v=fy-iy;
  if(!Number.isFinite(Z[k])||!Number.isFinite(Z[k+1])||!Number.isFinite(Z[k+nx])||!Number.isFinite(Z[k+nx+1]))return 0;
  return u>=v?(1-u)*arr[k]+(u-v)*arr[k+1]+v*arr[k+nx+1]:(1-v)*arr[k]+u*arr[k+nx+1]+(v-u)*arr[k+nx];
 };
 for(let i=0;i<p.length;i+=48){
  if(isGrid(i))for(let j=i;j<i+48;j+=12){
   const k=index(p[j],p[j+1]),w=smooth((off[k]-18)/24);
   if(w===0)continue;
   p[j+2]=final[k];const xx=k%nx,H=final[k];
   const get=idx=>Number.isFinite(Z[idx])?final[idx]:H;
   let X=((xx?get(k-1):H)-(xx+1<nx?get(k+1):H))/(2*cell),Y=(get(k-nx)-get(k+nx))/(2*cell),inv=1/Math.hypot(X,Y,1);
   p[j+3]=p[j+3]*(1-w)+X*inv*w;p[j+4]=p[j+4]*(1-w)+Y*inv*w;p[j+5]=p[j+5]*(1-w)+inv*w;
  }else if(p[i+11]!==1&&p[i+11]!==2){
   for(let j=i;j<i+48;j+=12)p[j+2]+=blend(delta,p[j],p[j+1]);
  }
 }
 for(let j=0;j<g.length;j+=12){
  const x=g[j],y=g[j+1],d=blend(off,x,y),w=smooth((d-20)/16);
  if(!w)continue;
  // The old analytic root sometimes floats above even the original grid;
  // bury just the foot, never stretch the individual trees.
  const z=blend(final,x,y);
  g[j+2]+=w*(z-.09-g[j+2]);
 }
 preparedBackdrops.add(asset);
}
function landscapePages(buffer, rows){
 const p=new Float32Array(buffer), road=[],land=[];
 for(const row of rows){
  const [,base,nRoad,nAll]=row;
  for(const [first,last,pages] of [[base,base+nRoad,road],[base+nRoad,base+nAll,land]]){
   for(let i=first;i<last;i+=512){
    const end=Math.min(i+512,last);
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for(let v=i*12;v<end*12;v+=12){
     const x=p[v],y=p[v+1],z=p[v+2],tag=p[v+11];
     // Spectator cards and turbine tips are expanded in the vertex shader.
     const pad=tag===30?Math.max(Math.abs(p[v+3]),Math.abs(p[v+4])):tag===43?Math.hypot(p[v+6],p[v+7]):0;
     x0=Math.min(x0,x-pad);x1=Math.max(x1,x+pad);
     y0=Math.min(y0,y-pad);y1=Math.max(y1,y+pad);
     z0=Math.min(z0,z-pad);z1=Math.max(z1,z+pad);
    }
    pages.push([i,end,x0,y0,z0,x1,y1,z1]);
   }
  }
 }
 return {road,land};
}
function landscapePlanes(vp,out,guard=0){
 // A cylinder projects onto each plane by a camera-only factor. Cache it
 // once per frustum, not six Math.hypot calls per tree per world/probe pass.
 const xy=out.rallyXY||(out.rallyXY=new Float64Array(6));
 for(let p=0;p<6;p++){
  const a=p%3,s=p<3?1:-1,i=p*4;
  for(let j=0;j<4;j++)out[i+j]=vp[4*j+3]+s*vp[4*j+a];
  xy[p]=Math.hypot(out[i],out[i+1]);
  if(guard)out[i+3]+=guard*Math.hypot(out[i],out[i+1],out[i+2]);
 }
 return out;
}
// All stage geometry is already uploaded on stage entry. Prepare the union
// of present, expected future and recently travelled viewing volumes before
// those pages are needed. Translate/rotate around the actual authored route
// (rather than using a straight velocity ray that misses a blind bend).
function preloadFrusta(vp,frame,course,compact){
 const speed=Math.min(58,Math.abs(frame.vel||0)),guard=(compact?3.5:5)+Math.min(7,speed*.12);
 const views=[landscapePlanes(vp,new Float64Array(24),guard)];
 if(!course||speed<.4)return views;
 const here=ie(course,frame.s),dir=frame.gear<0?-1:1,base=new O().fromArray(vp);
 for(const horizon of (compact?[.55,1.12,-.60]:[.42,.82,1.12,-1.04])){
  const at=ie(course,frame.s+dir*speed*horizon);
  const move=new O().makeTranslation(at[0],at[1],at[2])
   .multiply(new O().makeRotationZ(here[3]-at[3]))
   .multiply(new O().makeTranslation(-here[0],-here[1],-here[2]));
  views.push(landscapePlanes(base.clone().multiply(move.invert()).elements,
    new Float64Array(24),guard));
 }
 return views;
}
function insidePlant(q,x,y,z,r,down,up){
 const xy=q.rallyXY;
 for(let i=0;i<24;i+=4){
  const a=q[i],b=q[i+1],c=q[i+2];
  if(a*x+b*y+c*z+q[i+3]+r*(xy?xy[i>>2]:Math.hypot(a,b))+(c<0?down:up)*c<-.015)return false;
 }
 return true;
}
function plantVisible(views,x,y,z,r,down,up){
 for(const q of views)if(insidePlant(q,x,y,z,r,down,up))return true;
 return false;
}
function insideLandscape(page,planes){
 for(let i=0;i<24;i+=4){
  const a=planes[i],b=planes[i+1],c=planes[i+2];
  if(a*page[a<0?2:5]+b*page[b<0?3:6]+c*page[c<0?4:7]+planes[i+3]<-.01)return false;
 }
 return true;
}
// Preselect all pages that intersect the present or predicted/retained
// view volumes. Static vertex/index buffers are already resident. Keep
// these compact page references, but don't submit offscreen triangles.
function prepareLandscape(pages,views){
 return pages.filter(page=>views.some(v=>insideLandscape(page,v)));
}
function drawLandscape(pages,planes,draw){
 let first=-1,end=-1;
 const single=planes.length===24;
 for(const page of pages)if(single?insideLandscape(page,planes):planes.some(v=>insideLandscape(page,v))){
  if(end===page[0])end=page[1];
  else{if(first>=0)draw(first,end-first);first=page[0];end=page[1];}
 }
 if(first>=0)draw(first,end-first);
}
// Station windows miss adjacent sections of switchbacks. Use small immutable
// groups of consecutive roots and test their conservative world-space bounds.
function plantPages(w){
 const out=[];
 for(let i=0;i<w.length;i+=768){
  const end=Math.min(i+768,w.length);
  let xmin=Infinity,ymin=Infinity,xmax=-Infinity,ymax=-Infinity,zmin=Infinity,zmax=-Infinity,xy=0,zs=0;
  for(let a=i;a<end;a+=12){
   xmin=Math.min(xmin,w[a]);ymin=Math.min(ymin,w[a+1]);xmax=Math.max(xmax,w[a]);ymax=Math.max(ymax,w[a+1]);
   zmin=Math.min(zmin,w[a+2]);zmax=Math.max(zmax,w[a+2]);xy=Math.max(xy,Math.hypot(w[a+4],w[a+5]));zs=Math.max(zs,w[a+6]);
  }
  out.push([i,end,xmin,ymin,xmax,ymax,zmin,zmax,xy,zs]);
 }
 return out;
}
// Select detail relative to the permanent race corridor, not the moving eye.

// Original species templates in metre units. Build once per landscape load.
// Explicit cambium, tapered leaders and parent-attached branches; small alpha
// boughs use the existing photographed leaf atlas, not whole-crown sheets.
// Compact and extra pieces are disjoint parts of the *same* tree, chosen by
// permanent root proximity to the race corridor (never by the moving eye).
function botanicalTrees(raw,info){
 const source=new Float32Array(raw),meta=[],packed=[];
 const TAU=Math.PI*2;
 const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),scale=(a,x)=>a.map(v=>v*x);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>scale(a,1/Math.max(1e-8,Math.hypot(...a))),mix=(a,b,t)=>add(scale(a,1-t),scale(b,t));
 for(let species=0;species<10;species++){
  let state=(species+1)*491157;
  const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
  const range=(a,b)=>a+(b-a)*rand();
  const low=[],high=[];
  const evergreen=species<5, birch=species===5||species===7, aspen=species===6;
  // Norway spruce, open spruce, Scots pine, silver fir, young conifer;
  // silver birch, aspen, downy birch, woodland oak and autumn rowan.
  const H=[17,16.1,16.9,16.7,15.0,10.25,10.4,9.8,10.20,10.1][species];
  const R=[3.6,3.4,3.7,3.45,3.15,3.86,4.12,3.61,4.1,3.82][species];
  const pine=species===2||species===4;
  const lean=range(.10,.42),turn=rand()*TAU;
  const root=(h)=>[lean*(h*h)*Math.cos(turn)+.105*Math.sin(h*7.3+turn)*h,lean*(h*h)*Math.sin(turn)+.075*Math.sin(h*8.1)*h,H*h];
  const bark=birch?44:aspen?45:4;
  const wood=birch?[.83,.82,.77]:aspen?[.84,.83,.73]:evergreen?[.98,.90,.81]:[.91,.89,.79];
  function vertex(dst,v,n,uv,c,tag){dst.push(...v,...n,...uv,...c,tag)}
  function frustum(dst,a,b,ra,rb,sides,tag,shade=1){
   const dir=unit(sub(b,a)),x=unit(cross(dir,Math.abs(dir[2])>.92?[0,1,0]:[0,0,1])),y=cross(dir,x);
   const length=Math.hypot(...sub(b,a));
   const rings=[];
   for(let i=0;i<=sides;i++){
    const angle=i*TAU/sides,rad=add(scale(x,Math.cos(angle)),scale(y,Math.sin(angle)));
    const n=unit(add(rad,scale(dir,(ra-rb)/Math.max(.001,length))));
    const asym=1+.085*Math.sin(angle*3+turn);
    rings.push([add(a,scale(rad,ra*asym)),add(b,scale(rad,rb*asym)),n]);
   }
   // Geometry and texture follow the same axis; taper the radius, not UVs.
   for(let j=0;j<sides;j++){
    const A=rings[j],B=rings[j+1],c=wood.map(v=>v*shade);
    const v0=[A[0],A[2],[j/sides,a[2]*.74]],v1=[B[0],B[2],[(j+1)/sides,a[2]*.74]],
     v2=[B[1],B[2],[(j+1)/sides,b[2]*.74+.12]],v3=[A[1],A[2],[j/sides,b[2]*.74+.12]];
    for(const k of [v0,v1,v2,v0,v2,v3])vertex(dst,k[0],k[1],k[2],c,tag);
   }
  }
  function card(dst,a,b,w,cell,twist,shade){
   const d=unit(sub(b,a)),s=unit(cross(d,Math.abs(d[2])>.92?[0,1,0]:[0,0,1])),up=cross(s,d);
   const side=add(scale(s,Math.cos(twist)),scale(up,Math.sin(twist)));
   const n=unit(cross(d,side));const no=n[2]<0?scale(n,-1):n;
   // Tapered local bough in a perspective-correct folded card, oriented
   // along its supporting branch. All leaves are at realistic local scale.
   const at=(x,y)=>[(cell%4+.012+.976*x)/4,(Math.floor(cell/4)+.012+.976*y)/4];
   const tone=evergreen?[.83,.86,.77]:[.86,.89,.79];
   const col=(f)=>tone.map(t=>t*shade*f);
   const nodes=[[add(a,scale(side,-w*.87)),at(0,0),col(.79)],[a,at(.5,0),col(.83)],[add(a,scale(side,w*.87)),at(1,0),col(.79)],
    [add(b,scale(side,-w*.81)),at(0,1),col(1.04)],[add(b,scale(no,w*.17)),at(.5,1),col(1.04)],[add(b,scale(side,w*.81)),at(1,1),col(1.04)]];
   // Two angled quads per bough, preserving needle/leaf detail and avoiding a
   // single flat billboard even looking down from a replay camera.
   for(const idx of [[0,1,4,0,4,3],[1,2,5,1,5,4]]){
    const A=nodes[idx[0]][0],B=nodes[idx[1]][0],C=nodes[idx[2]][0];let norm=unit(cross(sub(B,A),sub(C,A)));if(norm[2]<0)norm=scale(norm,-1);
    for(const i of idx){const q=nodes[i];vertex(dst,q[0],norm,q[1],q[2],3)}
   }
  }
  function leaves(dst,a,b,w,cell,angle,shade){
   // Two angular boughs reveal the silhouette from the same root from
   // above or below instead of presenting a vertical wallpaper plane.
   card(dst,a,b,w,cell,angle,shade);
   card(dst,a,b,w*.76,cell,angle+1.19,shade*.91);
  }
  const segments=evergreen?8:6;
  const rr=evergreen?.235:birch?.157:aspen?.193:.265;
  let prev=root(-.034);
  for(let j=0;j<segments;j++){
   const a=j/segments,b=(j+1)/segments,tip=root(b),rad=t=>Math.max(.026,rr*Math.pow(1-t,.86)*(1+.44*Math.exp(-t*19)));
   frustum(low,prev,tip,rad(a),rad(b),7,bark);prev=tip;
  }
  const tiers=evergreen?(pine?6:9):6,lowStart=evergreen?(pine?.39:.18):(birch?.38:.29);
  const branchPhase=rand()*TAU;
  for(let t=0;t<tiers;t++){
   const rel=t/(tiers-.45),h=lowStart+(.954-lowStart)*rel;
   const radius=evergreen?R*(pine?(.63+.35*Math.sin(rel*2.8)):1.04-.79*rel):R*(.57+.46*Math.sin(rel*3.05+.32));
   const count=evergreen?(pine?4:5):4;
   for(let j=0;j<count;j++){
    const a=branchPhase+t*2.39996+j*TAU/count+range(-.25,.25);
    const ax=[Math.cos(a),Math.sin(a),0],side=[-ax[1],ax[0],0];
    const len=radius*range(.65,1.0),baseH=h+range(-.015,.015),start=root(baseH);
    const lift=evergreen?(pine?.11:range(-.18,.085)):range(.29,.65);
    const end=add(start,add(scale(ax,len),[0,0,lift*len]));
    const elbow=add(mix(start,end,.51),[0,0,evergreen?-.10*len:.055*len]);
    const cell=evergreen?(species+j+t)%4:(species===9?10+(j+t)%2:4+(species+j+t)%6);
    const diam=(evergreen?.065:.084)*(1.-.61*rel)*range(.73,1.21);
    const dst=(j===count-1&&t<tiers-1)?high:low;
    frustum(dst,start,end,diam,.008,4,bark,.83);
    const p0=mix(start,elbow,.52),p1=add(end,[0,0,evergreen?.07:.18]);
    const size=len*(evergreen?.29:.33)*range(.85,1.08);
    leaves(dst,p0,p1,size,cell,range(-.42,.48),range(.76,.99));
    // Distinct secondary arms with natural, open spaces between whorls.
    if(t<tiers-1&&j%2===0){
     const p=mix(elbow,end,.37);
     const sign=j%4===0?1:-1;
     const q=add(p,add(scale(side,len*.47*sign),add(scale(ax,len*.16),[0,0,evergreen?.11:len*.27])));
     frustum(high,p,q,diam*.34,.006,4,bark,.84);
     leaves(high,p,q,size*.74,cell,range(-.55,.55),range(.83,1.03));
    }
   }
  }
  if(birch||aspen){
   // A few fine live branches descend below the irregular crown. Birch
   // tips droop under their leaves, unlike upright fir leaders.
   for(let j=0;j<4;j++){
    const a=branchPhase+j*2.39996,h=.27+.035*j,u=root(h);
    const arm=R*(.33+.057*j),v=add(u,[arm*Math.cos(a),arm*Math.sin(a),.45+arm*.18]);
    const w=add(v,[arm*.33*Math.cos(a+.24),arm*.33*Math.sin(a+.24),-.42-arm*.26]);
    frustum(low,u,v,.035,.014,4,bark,.81);frustum(low,v,w,.014,.004,4,bark,.84);
    leaves(low,v,w,arm*.34,4+(species+j)%6,.78,.92);
   }
  }
  // The new conifer grows to a leading shoot, not a blunt horizontal disc.
  if(evergreen){
   const a=root(.89),b=root(.997);
   leaves(low,a,b,R*.19,species%4,.31,.89);
  }
  // Conservative original culling and replay volumes remain valid. Fit
  // the newly designed leader/leaf-tip corners inside their authored height.
  let highest=0;
  for(const data of [low,high])for(let i=0;i<data.length;i+=12)highest=Math.max(highest,data[i+2]);
  const fit=Math.min(1,info[species][3]/Math.max(.01,highest));
  if(fit<1)for(const data of [low,high])for(let i=0;i<data.length;i+=12){
   data[i+2]*=fit;
   const n=unit([data[i+3],data[i+4],data[i+5]/fit]);data.splice(i+3,3,...n);
  }
  const ofs=packed.length/12;packed.push(...low,...high);
  const nlo=low.length/12,nhi=high.length/12;
  meta.push([ofs,nlo,nhi,info[species][3],info[species][4],nlo]);
 }
 // Retain the original grasses/ferns/bushes and their formats byte for
 // byte. No stage package, root coordinate or collision changes.
 for(let g=10;g<info.length;g++){
  const row=info[g],start=packed.length/12;
  for(const f of source.subarray(row[0]*12,(row[0]+row[1]+row[2])*12))packed.push(f);
  meta.push([start,...row.slice(1)]);
 }
 return {data:new Float32Array(packed).buffer,meta};
}
function treeModels(groups,course,compact){
 // A fixed regional canopy budget, independent of the camera: the remaining
 // trees keep their authored two-view crowns at every approach distance.
 const road=course.road,period=compact?44:30;
 const flags=groups.map(w=>new Uint8Array(w.length/12)),winners=new Map(),mid=new Map();
 for(let g=0;g<Math.min(10,flags.length);g++){
  const roots=groups[g];
  for(let i=0;i<roots.length;i+=12){
   const s=roots[i+3],r=road[Math.max(0,Math.min(road.length-1,Math.round(s+50)))];
   const dx=roots[i]-r[0],dy=roots[i+1]-r[1],distance=Math.hypot(dx,dy);
   if(distance>21)continue;
   // The player can approach verge roots at any camera angle. Every trunk
   // immediately adjoining the driveable corridor uses its real 3D mesh.
   if(distance<r[5]+(compact?2.85:4.25))flags[g][i/12]=1;
   const side=dx*Math.cos(r[3])-dy*Math.sin(r[3])>=0?1:0;
   const key=2*Math.floor((s+100)/period)+side;
   const score=distance+1.7*Math.sin(roots[i]*.59+roots[i+1]*.28);
   // More spatially representative real foliage near the route, but a
   // separate compact mesh budget; scenery never changes with camera distance.
   if(distance<Math.min(compact?13.2:17.5,r[5]+(compact?8.8:13.5))){
    const regional=2*Math.floor((s+100)/(compact?16:7))+side;
    if(!mid.has(regional)||score<mid.get(regional).score)mid.set(regional,{g,i,score});
   }
   if(!winners.has(key)||score<winners.get(key).score)winners.set(key,{g,i,score,distance});
  }
 }
 for(const {g,i} of mid.values())flags[g][i/12]=1;
 for(const {g,i,distance} of winners.values())flags[g][i/12]=distance<(compact?6.8:8.2)?2:1;
 // Undergrowth also gets permanent authored detail levels. A moving eye
 // can no longer turn an already visible 3D bush into a billboard (or vice
 // versa). Compact devices have a smaller *spatial*, not distance-LOD, budget.
 const bushes=new Map(),periodSmall=compact?12:7;
 for(let g=10;g<Math.min(19,groups.length);g++){
  const w=groups[g];
  for(let i=0;i<w.length;i+=12){
   const station=w[i+3],r=road[Math.max(0,Math.min(road.length-1,Math.round(station+50)))];
   const dx=w[i]-r[0],dy=w[i+1]-r[1],dist=Math.hypot(dx,dy),side=dx*Math.cos(r[3])-dy*Math.sin(r[3])>=0?1:0;
   if(g<15){
    if(dist>r[5]+(compact?5:9))continue;
    const key=2*Math.floor((station+100)/periodSmall)+side,score=dist+.8*Math.sin(w[i]*1.59+w[i+1]*.74);
    if(!bushes.has(key)||score<bushes.get(key).score)bushes.set(key,{g,i,score,dist});
   }else if(dist<r[5]+2.2){
    const key=Math.abs(Math.sin(w[i]*12.9898+w[i+1]*78.233)*43758.5453)%1;
    if(key<(compact?.10:.24))flags[g][i/12]=1;
   }
  }
 }
 for(const {g,i,dist} of bushes.values())flags[g][i/12]=!compact&&dist<7?2:1;
 return flags;
}
function coverage(d,near,far){
 const u=Math.max(0,Math.min(1,(far-d)/Math.max(.001,far-near)));
 return u*u*(3-2*u);
}
 // Assembled from the authoring modules by install_stage_tour.py.
 // This module lives inside RallyStage. All new maps are selected per stage.
// Satnav, physics and replay retain their original course JSON.
const textureSets={"common":{"peopleMap":"scenery/fans-add49c8d852fa6.webp","vergeMap":"scenery/tufts-bd35abdda3d6f0.webp","rockMap":"scenery/stone-6a65085fccd80e.webp","shingleMap":"scenery/shingle-3f5f5cf461f030.webp","houseScan":"scenery/architecture-detail-401ef568b4f063.webp"},"stages":{"fir":{"skyMap":"scenery/sky-fir-50f8ffaddf42a7.jpg","skyRadiance":"scenery/radiance-fir-bd5922c06500b9.png","roadScan":"scenery/worn_asphalt-b3806a37d4c7cd.jpg","groundMap":"scenery/leaves_forest_ground-93e26a4cdb258c.webp"},"fin":{"skyMap":"scenery/sky-fin-1fdccfc7c45db0.jpg","skyRadiance":"scenery/radiance-fin-16f8cd0ef9a1c6.png","roadScan":"scenery/gravel_road-3876f62cee93e7.jpg","groundMap":"scenery/aerial_grass_rock-dd6e57b77ce3d2.webp"},"por":{"skyMap":"scenery/sky-por-445ff3f44f3e83.jpg","skyRadiance":"scenery/radiance-por-34720c3359de80.png","roadScan":"scenery/gravelly_sand-76adbb7f6c2122.jpg","groundMap":"scenery/aerial_grass_rock-dd6e57b77ce3d2.webp"},"sar":{"skyMap":"scenery/sky-sar-b9f97342922448.jpg","skyRadiance":"scenery/radiance-sar-37d35f59402bc7.png","roadScan":"scenery/rocky_trail_02-9ccf4592ef94ac.jpg","groundMap":"scenery/dry_ground_rocks-93b2e436351d10.webp"},"alp":{"skyMap":"scenery/sky-alp-bb16ae47408209.jpg","roadScan":"scenery/worn_asphalt-b3806a37d4c7cd.jpg","groundMap":"scenery/stone-6a65085fccd80e.webp"},"swe":{"skyMap":"scenery/sky-swe-9995ec58883e95.jpg","skyRadiance":"scenery/radiance-swe-0e2b82f183ddf9.png","roadScan":"scenery/snow_04-8961135a63822c.jpg","groundMap":"scenery/snow_03-32f93f1a0835c1.webp"},"ger":{"skyMap":"scenery/sky-ger-b1f4138add7307.jpg","skyRadiance":"scenery/radiance-ger-e2e597c1dfd883.png","roadScan":"scenery/worn_asphalt-b3806a37d4c7cd.jpg","groundMap":"scenery/aerial_grass_rock-dd6e57b77ce3d2.webp"},"wal":{"skyMap":"scenery/sky-wal-badf11ae6e2392.jpg","skyRadiance":"scenery/radiance-wal-62d21dedebc44e.png","roadScan":"scenery/brown_mud_rocks_01-c45abe0b8ceddc.jpg","groundMap":"scenery/aerial_grass_rock-dd6e57b77ce3d2.webp"}}};
function maps(stage){
 const k=stage?.typ||"fir";
 return {...textureSets.common,...textureSets.stages[k]};
}
// Sun vector in game space, skylight in shadow, direct gain, aerial tint,
// extinction, panorama rotation. The overcast stages use a broad high light.
// Exposures below are linear irradiance, not a tint over the finished frame.
// Sky, key and air are independent: a snowy forest remains bright in open
// shade; unlit ground at night is not illuminated by a daytime blue fog.
const climates={
 fir:[[-.22,.24,.95],[.78,.812,.846],[.39,.394,.399],[.465,.532,.587],.0036,.16],
 fin:[[-.79,.18,.59],[.162,.235,.314],[2.20,2.08,1.85],[.623,.711,.782],.00055,.30],
 por:[[-.31,-.51,.80],[.200,.269,.359],[1.80,1.70,1.52],[.639,.721,.792],.00065,.755],
 sar:[[-.92,.19,.345],[.14,.205,.29],[2.95,2.80,2.60],[.705,.713,.720],.00055,.95],
 alp:[[-.35,.22,.91],[.009,.014,.022],[.0028,.0035,.0047],[.013,.018,.026],.0026,.23],
 swe:[[-.88,.25,.41],[.455,.558,.704],[1.22,1.12,.94],[.735,.792,.848],.00095,.30],
 ger:[[-.38,.25,.89],[.591,.666,.718],[.471,.447,.401],[.65,.695,.737],.00145,.37],
 wal:[[.16,.35,.925],[.69,.737,.778],[.39,.391,.385],[.484,.547,.586],.0029,.32]
};
// V49: distinct weather rather than a universal white veil. The second
// term appears only beyond the near/middle ground, continuously as distance
// builds. Retain distant aerial perspective and rainy forest atmosphere.
// Coefficients are per metre / per metre squared; the night path is retained.
const aerialProfiles={
 fir:[24,.000045],fin:[54,.0000028],por:[52,.0000030],sar:[46,.0000045],
 alp:[0,.000010],swe:[50,.0000032],ger:[45,.0000040],wal:[24,.000038]
};
const directionalAir={fin:[.0032,54],por:[.0019,48],sar:[.0029,52]};
// Directional upper-hemisphere cosine integrals of the actual CC0 HDR skies.
const skyHorizon={
 fir:[[0.6528,0.6519,0.6500],[0.6500,0.6500,0.6500],[0.6500,0.6500,0.6500],[0.6500,0.6500,0.6500]],
 fin:[[1.0078,0.9294,0.8144],[0.9775,0.9933,0.9671],[1.4500,1.4500,1.4500],[0.7918,0.7375,0.6500]],
 por:[[1.1951,1.2230,1.2150],[0.6500,0.6500,0.6557],[0.7094,0.7236,0.7349],[1.3426,1.3310,1.2712]],
 sar:[[0.6500,0.7211,0.7881],[1.4500,1.4500,1.4500],[0.8085,0.8923,0.9370],[1.4500,1.4500,1.4500]],
 swe:[[1.1923,1.2006,1.1569],[1.4500,1.4500,1.4500],[1.4500,1.4500,1.4500],[1.1592,1.1788,1.1596]],
 ger:[[0.6913,0.6904,0.6950],[0.8155,0.8021,0.7794],[0.9233,0.9107,0.8903],[0.6500,0.6500,0.6500]],
 wal:[[0.6559,0.6593,0.6673],[1.0351,1.0184,0.9847],[1.2219,1.1544,1.0574],[0.6891,0.7078,0.7299]]
};
// The broad dipped lamps and distance spots share the actual chassis pose.
// This GLSL is also reusable by tyre spray, so powder and wet road see the
// same beam. All shaping is in metres; turning the camera alone never moves it.
function sceneryHeadlamps(k){
 if(k!=="alp")return "vec3 headlamps(vec3 point){return vec3(0.);}";
 return `vec3 headlamps(vec3 point){
  vec3 p=point-beamOrigin.xyz;
  float planar=max(length(stageAim.xy),.001);
  vec2 f=stageAim.xy/planar;
  float z=dot(p.xy,f);
  if(z<=-.42||z>=164.)return vec3(0.);
  float range=max(0.,z),x=dot(p.xy,vec2(f.y,-f.x)),y=p.z-z*stageAim.z/planar;
  // Independent left/right optics: 1.4 m spacing resolves close to the car,
  // the overlapping patterns merge with distance rather than painting rings.
  float ax=abs(x),z2=range*range;
  vec2 fan=vec2(max(ax-.71,0.)/(1.45+.49*range),
               (y+.100*range)/(.84+.108*range));
  vec2 spot=vec2((ax-.71-.033*range)/(.78+.112*range),
                (y+.012*range)/(.52+.061*range));
  float low=exp(-1.48*dot(fan,fan))/(1.+.00077*z2);
  float high=exp(-1.64*dot(spot,spot))/(1.+.000192*z2)*mix(.57,1.,smoothstep(3.,17.,range));
  float shoulder=1.-.83*smoothstep(.027,.097,(y-.60)/max(3.,range));
  float envelope=smoothstep(-.42,.90,z)*(1.-smoothstep(120.,164.,z));
  return envelope*(vec3(1.70,1.68,1.54)*low*shoulder+
        vec3(4.45,4.54,4.43)*high);
 }`;
}
const glFloat=n=>Number(n).toFixed(6),vec=a=>"vec3("+a.map(glFloat).join(",")+")";
function sceneryLight(k){
 const [s,a,b,haze,ext,rot]=climates[k];
 const [hazeStart,hazeCurve]=aerialProfiles[k];
 const night=k==="alp";
 return `
uniform sampler2D skyMap;
uniform highp sampler2DShadow sunDepth;
uniform mat4 vSun;
uniform vec4 stageAim,beamOrigin;
${night?"uniform vec4 flare;":""}
const vec3 sunlight=normalize(${vec(s)});
const vec3 air=${vec(haze)};
const vec3 ambientLight=${vec(a)};
const vec3 keyLight=${vec(b)};
float luminance(vec3 q){return dot(q,vec3(.24,.64,.12));}
vec3 tourLandscape(vec3 r){
 // Yaw wraps. Clamp latitude to the captured elevation band. Explicit
 // gradients prevent the horizontal seam from selecting the coarsest mip.
 float phi=atan(r.y,r.x);
 float el=asin(clamp(r.z,-1.,1.));
 vec2 uv=vec2(${glFloat(rot)}+phi*.15915494, .7142857-(el-${k==="wal"?".061":k==="por"?".033":k==="sar"?".038":k==="swe"?".024":".014"})*.72756545);
 uv.y=clamp(uv.y,.004,.992);
 vec3 c=textureLod(skyMap,uv,.20).rgb;
 ${k==="fir"?`c=mix(c*vec3(.81,.86,.91),air,.24);`:
    k==="wal"?`c=mix(c*vec3(.85,.90,.96),air,.16);`:
    k==="ger"?`c=mix(c*vec3(.86,.91,.936),air,.17);`:
    night?`float dusk=smoothstep(.082,.51,r.z);
    float sky=smoothstep(.48,.99,luminance(c));
    c=mix(vec3(.006,.010,.016)+vec3(.012,.019,.028)*c.b*c.b,vec3(.041,.058,.083),sky*.79);
    c*=1.-.40*dusk;`:
    k==="swe"?`c=mix(c*vec3(1.014,1.,.984),air,.055);`:
    `c=mix(c,air,.043);`}
 // Fade the bottom of the projection out to our continuous haze colour.
 #ifdef RALLY_HDR
 ${k==="fin"||k==="por"||k==="sar"||k==="swe"?`float toward=max(0.,dot(r,sunlight));
 // The same sun appears in the HDR scenery capture and glossy car probe.
 // The broad aureole is intentionally modest; the narrow hotspot is resolved
 // at a minimum angular size for the 96–192 pixel probe faces.
 float solar=3.0*pow(toward,2200.)+.12*pow(toward,96.);
 c=sqrt(c*c+keyLight*solar*smoothstep(-.01,.08,r.z));`:""}
 #endif
 return mix(c,air,1.-smoothstep(-.26,-.052,r.z));
}
// Same snapped caster atlas in the main view, wet mirror and environment
// capture. Geometry, rather than eye distance, determines its coverage.
vec3 solarCoord(vec3 p,vec3 n){
 vec3 q=(vSun*vec4(p+n*.044,1.)).xyz*.5+.5;
 float slopeCos=abs(dot(n,sunlight));
 // Upper bound on receiver-depth change across our actual PCF footprint.
 // The 144 m / 312 m ratio is from the snapped sun atlas projection.
 // A constant depth bias stripes long, low-angle Swedish snowbanks.
 float tanSlope=sqrt(max(0.,1.-slopeCos*slopeCos))/max(.12,slopeCos);
 float kernel=${k==="swe"?"1.6":k==="fir"||k==="wal"?"3.35":k==="ger"?"2.55":".78"};
 float bias=(.66+.78*kernel)*.461539*tanSlope/float(textureSize(sunDepth,0).x);
 q.z-=max(.00038+.00035*(1.-slopeCos),min(.0027,.00016+bias));
 return q;
}
float solarEdge(vec3 q){return max(max(abs(q.x-.5),abs(q.y-.5)),abs(q.z-.5));}
float solarFade(float e){return smoothstep(.354,.488,e);}
float shelter(vec3 P,vec3 n){
 vec3 q=solarCoord(P,n);
 float e=solarEdge(q);if(e>=.488)return 1.;
 float width=${k==="swe"?"1.60":k==="fir"||k==="wal"?"3.35":k==="ger"?"2.55":".78"};
 vec2 off=vec2(width)/vec2(textureSize(sunDepth,0));
 // Fixed rotation with hardware comparison bilerp: crisp tree/trunk contact
 // under clear sun, broader penumbra in overcast. No time/screen-space noise.
 float vis=texture(sunDepth,q+vec3(off*vec2(-.79,.26),0.))+
           texture(sunDepth,q+vec3(off*vec2(.26,.79),0.))+
           texture(sunDepth,q+vec3(off*vec2(-.26,-.79),0.))+
           texture(sunDepth,q+vec3(off*vec2(.79,-.26),0.));
 return mix(.25*vis,1.,solarFade(e));
}
float sceneryVisibility(vec3 p,vec3 n,int pass){
 if(pass==0)return shelter(p,n);
 vec3 q=solarCoord(p,n);float e=solarEdge(q);
 return e>=.488?1.:mix(texture(sunDepth,q),1.,solarFade(e));
}
${sceneryHeadlamps(k)}
// Split-sky irradiance. The upward hemisphere tints open, shadowed surfaces;
// the downward hemisphere returns the local ground colour (snow bounces much
// more light than wet leaf litter). It is not a GI bounce/path tracer.
vec3 incident(vec3 p,vec3 n,float sun,float softness){
 float hemi=clamp(.5+.5*n.z,0.,1.);
 vec3 ground=${k==="swe"?"vec3(.514,.582,.653)":k==="alp"?"vec3(.003,.004,.005)":k==="fir"||k==="wal"?"vec3(.103,.112,.091)":k==="sar"||k==="por"?"vec3(.209,.159,.105)":"vec3(.151,.153,.104)"};
 vec3 fill=mix(ground,ambientLight,hemi);
 ${skyHorizon[k]?`
 vec3 hx=n.x>=0.? ${vec(skyHorizon[k][0])}:${vec(skyHorizon[k][1])};
 vec3 hy=n.y>=0.? ${vec(skyHorizon[k][2])}:${vec(skyHorizon[k][3])};
 float ax=n.x*n.x,ay=n.y*n.y;
 vec3 directional=(hx*ax+hy*ay)/max(.001,ax+ay);
 // Low-order directional variation, bounded and fade at zenith.
 vec3 skyDiffuse=ambientLight*mix(vec3(1.),directional,.42*(ax+ay));
 fill=mix(ground,skyDiffuse,hemi);`:""}
 fill*=${k==="fin"||k==="por"||k==="sar"?".69+.31*sun":k==="swe"?".87+.13*sun":".85+.15*sun"};
 float diffuse=max(dot(n,sunlight),0.)/max(sunlight.z,.57);
 float wrap=clamp((dot(n,sunlight)+.31)/(max(sunlight.z,.57)+.31),0.,1.45);
 vec3 key=keyLight*min(1.64,mix(diffuse,wrap,softness))*sun;
 ${night?`vec3 flame=flare.xyz-p;
 float fuzz=1./(1.+.56*dot(flame,flame));
 fill+=vec3(4.02,.302,.093)*fuzz*flare.w*(.55+.45*max(.0,dot(flame/max(.1,length(flame)),n)));
 // Road photometry is expressed at grazing incidence; retain this response
 // while keeping away-facing banks, walls and props on the dark side.
 vec3 toLamp=beamOrigin.xyz-p;
 float alignment=dot(n,toLamp/max(.1,length(toLamp)));
 float front=.25+.75*smoothstep(-.20,.20,alignment);
 return fill+key+headlamps(p)*front;`:"return fill+key;"}
}
// One-bounce ground irradiance, sampled from the actual world-ground atlas.
// This approximate Lambertian bounce is strongest on down-facing leaves,
// fenders and vertical rocks; upward-facing ground does not light itself.
vec3 scanBounce(vec3 groundColour,vec3 n,float visible){
 ${night?'return vec3(0.);':`float hemisphere=clamp(.5-.5*n.z,0.,1.);
 vec3 g=groundColour*groundColour;
 return g*(ambientLight*.34+keyLight*(.11+.20*visible))*hemisphere;`}
}
vec3 sceneryDiffuse(vec3 colour,vec3 flux){
 // Texture scans and atlases are display-referred UNORM. Decode albedo
 // before multiplying radiance, then use a hue-preserving highlight shoulder
 // on the receiver only (no global contrast/saturation filter).
 vec3 a=max(colour,vec3(0.)),r=a*a*max(flux,vec3(0.));
 #ifdef RALLY_HDR
 return sqrt(r);
 #else
 float peak=max(r.r,max(r.g,r.b)),w=max(0.,peak-.77);
 // Above 0.77 the shoulder approaches display white monotonically; it
 // cannot invert a highlight or independently clip RGB channels.
 float gain=1.-w*w/max(.00001,peak*(.23+w));
 return sqrt(r*gain);
 #endif
}
vec3 leafFlux(vec3 n,vec3 ray,float visible,float blade){
 ${night?'return vec3(0.);':`float facing=max(dot(ray,sunlight),0.);
 float back=.24+.76*facing*facing;
 float crossLight=.34+.66*(1.-abs(dot(n,sunlight)));
 vec3 transmission=keyLight*vec3(.83,1.05,.65)*visible*back*crossLight*(.024+.26*blade);
  ${k==="fir"||k==="wal"||k==="ger"?`transmission+=ambientLight*vec3(.87,1.06,.70)*blade*.082*(.40+.60*(1.-abs(n.z)));`:""}
  return transmission;`}
}
// Low-step single-scatter path for sunny forests. It tests the existing
// world canopy shadow depth at actual points in the air. This is not a
// camera overlay/painted streak, nor a second landscape render.
float shaftVisibility(vec3 p){
 vec3 q=(vSun*vec4(p,1.)).xyz*.5+.5;
 float edge=solarEdge(q);
 if(edge>=.488)return 1.;
 return mix(texture(sunDepth,q),1.,solarFade(edge));
}
vec3 atmosphere(vec3 c,vec3 ray,float dist,int pass){
 float far=max(0.,dist-${glFloat(hazeStart)});
 float f=1.-exp(-${glFloat(ext)}*dist-${glFloat(hazeCurve)}*far*far);
 ${k==="sar"?`float dust=sin((ray.x+eye.x)*.14+(ray.y+eye.y)*.063-info.x*.42);
  c=mix(c,vec3(.81,.697,.545),(.030+.023*dust)*smoothstep(16.,75.,dist)*exp(-.16*abs(ray.z)));`:""}
 // Camera-relative panoramas belong in the sky, never on a solid. Airlight
 // lowers contrast but keeps authored landforms visible at the horizon.
 // The dark mountains retain their silhouette; there is no luminous blue
 // airlight lifting unlit roadside geometry on the night stage.
 float airAmount=${night?".56":k==="swe"?".77":".78"}*f;
 #ifdef RALLY_HDR
 // Linear fog is intrinsically brighter over dark leaves than a display
 // lerp. Calibrate extinction so nearby rain vegetation retains detail.
 float calibrated=airAmount*${k==="fir"||k==="wal"?".46":night?".72":".69"};
 c=sqrt(mix(c*c,air*air,calibrated));
 ${directionalAir[k]?`if(pass==0&&dist>7.){
  vec3 dir=ray/max(.01,dist);
  float mu=max(0.,dot(dir,sunlight));
  // Aerosol haze is strongly forward scattering, not a white screen
  // even when looking away from the sun. A small smooth angular ramp
  // retains real sun rays through the canopy without lifting shade.
  float phase=smoothstep(.30,.76,mu)*(.018+.982*pow(mu,8.));
  float reach=min(dist,${glFloat(directionalAir[k][1])});
  if(phase>.001){
   float vis=0.;
   // Deterministic canopy-shadow integration, only along visible sunward
   // air paths. The camera does not paint arbitrary god-ray streaks.
   for(int i=0;i<6;i++){
    float at=(float(i)+.5)/6.;
    vis+=shaftVisibility(eye.xyz+dir*(1.2+(reach-1.2)*at));
   }
   vis*=1./6.;
   float density=${glFloat(directionalAir[k][0])};
   float scatter=(1.-exp(-density*reach))*phase*vis*.22*smoothstep(7.,23.,dist);
   c=sqrt(c*c+keyLight*scatter);
  }
 }`:""}
 ${night?`vec3 beamScatter=(headlamps(eye.xyz+ray*.32)+headlamps(eye.xyz+ray*.71))*.5;
 c=sqrt(c*c+beamScatter*(.014*(1.-exp(-dist*.018))));`:""}
 #else
 c=mix(c,air,airAmount);
 #endif
 ${night?`if(flare.w>0.){
  vec3 origin=flare.xyz-eye.xyz;
  vec3 r=ray/max(dist,.01);
  float at=clamp(dot(origin,r),0.,dist);
  vec3 delta=origin-r*at;
  float field=dot(delta,delta);
  float cloud=.65+.24*sin(ray.z*.48+info.x*.95+ray.x*.27);
  c+=vec3(.95,.065,.013)*(1.25*exp(-field*22.)+.39*exp(-field*1.72)+cloud*.162*exp(-field*.135))*flare.w;
 }`:""}
 return c;
}
`;
}
// A snapped orthographic depth texture shared by the road, roadside, front
// camera, wet mirror and moving environment probes. Trees are alpha-tested
// using the same boughs as the visible meshes. No photogrammetry at runtime.
function makeSun(gl,stage,small,bind,compile,terrainVS,plantVS,batches,terrainVAO,
                 plantVAO,groups,plantInfo,setInstances,terrainPages,worldRender=null,worldPlantConfig=null){
 const k=stage?.typ||'fir',axis=climates[k][0],size=small?1024:2048;
 const depth=gl.createTexture(),target=gl.createFramebuffer();
 bind('sunDepth');gl.bindTexture(gl.TEXTURE_2D,depth);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
 for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,target);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incompatible WebGL shadow framebuffer');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const solid=compile("Terrain depth",terrainVS,`#version 300 es
 precision highp float;
 flat in int tag;in vec2 uv;
 uniform sampler2D peopleMap;
 void main(){
  if(tag==30&&texture(peopleMap,uv).a<.46)discard;
  if(tag==33||tag==38||tag==39||tag==43)discard;
 }`);
 const leaf=compile("Canopy depth",plantVS,`#version 300 es
 precision highp float;
 flat in int tag;in vec2 uv;
 uniform sampler2D trees;
 void main(){if(tag==3&&texture(trees,uv).a<.38)discard;}`);
 const [sx,sy,sz]=axis.map(a=>a/Math.hypot(...axis)),r=Math.hypot(sx,sy);
 let x=[sy/r,-sx/r,0],y=[sz*sx/r,sz*sy/r,-r],z=[-sx,-sy,-sz];
 const matrix=new Float32Array(16);
 matrix[15]=1;
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 let center=null,lastSun=null;const shadowScratch=new Float32Array(Math.max(...groups.slice(0,15).map(g=>g.length),12));
 function update(frame){
  const eye=frame.eye,dir=frame.weather?.lightDir,movedSun=dir&&(!lastSun||dot(dir,lastSun)<.99998629);
  if(center&&!movedSun&&Math.hypot(eye[0]-center[0],eye[1]-center[1],eye[2]-center[2])<14)return;
  if(dir){const [a,b,c]=dir,r=Math.max(.00001,Math.hypot(a,b));x=[b/r,-a/r,0];y=[c*a/r,c*b/r,-r];z=[-a,-b,-c];lastSun=dir.slice();}
  center=eye.slice(0,3);
  // Quantise the two transverse axes to whole shadow texels. Refreshes do
  // not slide the edges of shadows across the road, even on steep hills.
  for(const [i,a] of [x,y,z].entries()){
   const extent=i===2?156:72;
   for(let j=0;j<3;j++)matrix[4*j+i]=a[j]/extent;
   matrix[12+i]=-Math.round(dot(a,center)*size/(2*extent))*2/size;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,size,size);
  gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(solid.p);gl.uniformMatrix4fv(solid.u.vp,false,matrix);
  if(solid.u.eye)gl.uniform4fv(solid.u.eye,eye);
  gl.bindVertexArray(terrainVAO);
  // Use the real world-space shadow receiver volume, not a station range
  // that drops adjacent switchback hillsides and their shadows.
  const planes=landscapePlanes(matrix,new Float64Array(24),4);
  if(worldRender){worldRender.draw(solid,matrix,3);gl.useProgram(leaf.p);gl.uniform4f(leaf.u.info,0,0,0,0);worldRender.drawPlants(leaf,null,matrix,3,frame,worldPlantConfig);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return;}
  if(terrainPages){
   const draw=(first,count)=>gl.drawElements(gl.TRIANGLES,count*1.5,gl.UNSIGNED_INT,first*6);
   drawLandscape(terrainPages.road,planes,draw);drawLandscape(terrainPages.land,planes,draw);
  }else for(const row of batches)if(inSight(row,frame,132)){
   gl.drawElements(gl.TRIANGLES,row[3]*1.5,gl.UNSIGNED_INT,row[1]*6);
  }
  gl.useProgram(leaf.p);gl.uniformMatrix4fv(leaf.u.vp,false,matrix);
  gl.uniform4f(leaf.u.info,0,0,0,0);
  gl.bindVertexArray(plantVAO);
  for(let g=0;g<15;g++){
   const src=groups[g], [base,compactCount,,height,wide,shadowCount]=plantInfo[g],n=shadowCount||compactCount;
   let count=0;
   const data=shadowScratch;
   for(let j=0;j<src.length;j+=12){
    const radius=1.15*wide*Math.hypot(src[j+4],src[j+5]),up=height*src[j+6],down=-.6*src[j+6];
    if(!insidePlant(planes,src[j],src[j+1],src[j+2],radius,down,up))continue;
    data.set(src.subarray(j,j+12),count*12);count++;
   }
   if(!count)continue;
   setInstances(data.subarray(0,count*12));
   gl.drawArraysInstanced(gl.TRIANGLES,base,n,count);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 function lower(src,d){
  let l=0,h=src.length/12;
  while(l<h){const m=(l+h)>>1;if(src[m*12+3]<d)l=m+1;else h=m}
  return l;
 }
 return {update,matrix};
}

// Ground cover uses the actual two triangles of the verge ribbons, including
// the bank angle and the uneven edges of the original Fir Pass mesh. Derive
// it once per load, without extra bytes in each route or physics obstacles.
function groundCover(assets,groups){
 const k=assets["course.json"].stage?.typ||"fir";
 const profile={
  fir:[3.5,.42,[0,1,1,3,3,6,13]],fin:[6.8,.46,[0,0,0,1,2,2,3,4]],
  por:[7.1,.51,[0,0,2,4,4,4,8,9,10,12]],sar:[4.89,.57,[4,4,5,10,11,11,12,12,14,15]],
  ger:[5.3,.364,[0,0,2,4,4,4,5,12]],wal:[7.9,.56,[4,4,4,5,5,6,7,7,13]],
  swe:[.27,.306,[4,5,13]],alp:[1.83,.39,[4,5,6,10,12,13]]
 }[k];
 let state=73597+profile[2].length;
 function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 const [density,scale,cells]=profile,q=new Float32Array(assets["earth.raw"]);
 const instances=[];
 for(let i=0;i<q.length;i+=48){
  if(q[i+11]!==2)continue;
  const edge=q[i+6],r=q[i+18];
  if(r<=edge||r>5.2||q[i+31]-q[i+7]>1.1)continue;
  const near=edge<.35, station=q[i+7];
  if(k==="wal"&&station>824&&station<854)continue;
  if(k==="ger"&&station>330&&station<389&&edge<1.35)continue;
  if(k==="por"&&station>730&&station<865&&near)continue;
  const patch=Math.max(.08,.65+.32*Math.sin(station*.231+q[i+1])+.37*Math.sin(q[i]*1.33)+.28*Math.cos(station*.87));
  const num=Math.floor(density*(near?.46:edge<1.4?.72:.527)*patch+rnd());
  for(let j=0;j<num;j++){
   let a=rnd(),b=rnd();
   if(edge+(r-edge)*a<(k==="swe"?.81:k==="sar"||k==="por"?.305:.155))continue;
   // The shared diagonal is vertices 0-2, not a bilinear approximation.
   const weights=a>b?[1-a,a-b,b,0]:[1-b,0,a,b-a];
   const sample=id=>q[i+id]*weights[0]+q[i+12+id]*weights[1]+q[i+24+id]*weights[2]+q[i+36+id]*weights[3];
   const s=sample(7),h=scale*(near?.46:.97)*(.43+1.06*rnd())*(.71+.43*patch);
   const cell=cells[Math.floor(rnd()*cells.length)];
   let v=.72+rnd()*.31;
   const col=k==="wal"?[v*.84,v*.829,v*.791]:k==="fir"?[v*.66,v*.705,v*.71]:[v,v,v];
   const width=h*(.83+.78*rnd()),rot=rnd()*6.283;
   instances.push([sample(0),sample(1),sample(2)-.119*h,s,width*Math.cos(rot),width*Math.sin(rot),h,rnd(),...col,cell]);
  }
 }
 // Make room for land-specific undergrowth while retaining full-size tree
 // trunks and their authored collision positions.
 for(let i=10;i<19;i++){
  const g=groups[i],shrub=i<15;
  const ratio=({fir:.91,fin:.78,por:.64,sar:.712,alp:.68,swe:.47,ger:.61,wal:.41})[k];
  for(let j=0;j<g.length;j+=12){
   const factor=(shrub?ratio:Math.min(1,ratio+.085))*(.88+rnd()*.21);
   // Replace the older broad four-card weeds with distinct isolated plants.
   // Keep the original trunks and the larger shrubs for parallax.
   if(i>=15&&k!=="fir"){
    const height=(.11+Math.pow(rnd(),1.48)*.44)*ratio;
    const size=height*(1.07+.71*rnd()),angle=rnd()*Math.PI*2;
    let v=.79+rnd()*.263;
    if(k==="swe"||k==="alp")v*=.78;
    if(k!=="swe"||rnd()>.82)instances.push([g[j],g[j+1],g[j+2]-.105*height,g[j+3],size*Math.cos(angle),size*Math.sin(angle),height,rnd(),v,v,v,cells[Math.floor(rnd()*cells.length)]]);
   }
   g[j+4]*=factor;g[j+5]*=factor;g[j+6]*=factor;
  }
  if(i>=15&&k!=="fir")groups[i]=new Float32Array(0);
 }
 instances.sort((a,b)=>a[3]-b[3]);
 const out=new Float32Array(instances.length*12);
 for(let i=0;i<instances.length;i++)out.set(instances[i],i*12);
 return out;
}

// Surface zones are the tyre model's zones. Only wear, exposed aggregate
// and micro-reflections move across their boundaries.
function roadShader(k){
 const tints={fir:[.209,.218,.23],fin:[.70,.625,.536],por:[.77,.661,.512],sar:[.746,.594,.413],
  ger:[.292,.303,.312],swe:[.84,.885,.92],wal:[.354,.317,.27],alp:[.297,.301,.309]};
 const gravel=['por','fin','sar','wal'].includes(k);
 const wet=['fir','wal','alp','swe'].includes(k);
 const raining=k==='fir'||k==='wal';
 const width={fin:2.83,por:2.93,sar:2.72,ger:3.52,swe:3.09,wal:2.91,alp:3.07,fir:2.32}[k];
 const scale={fin:.418,por:.369,sar:.428,ger:.392,swe:.295,wal:.58,alp:.41,fir:.52}[k];
 const rutWeight={fin:'.135',por:'.094',sar:'.145',wal:'.24'}[k];
 const material={
 fir:`
  // Rain through a canopy. Little ridges of gravel and leaf litter interrupt
  // the reflection along the edges, while smooth pools reveal the tree line.
  float spill=smoothstep(.827,1.04,edge+.115*(rough.r-.48)+.098*(chippings.r-.5));
  c*=.88+.18*variation+.33*(grain-.5)+.17*(rough.b-.5)-.12*swept;
  float layerMask=broken+.07*rut+.043*swept+.042*(grain-.5);
  float pools=smoothstep(.519,.712,layerMask);
  water=clamp(.385+.44*pools+.21*layerMask+.12*(scan.g-.5)-.45*spill,.08,.96);
  smoothFilm=pools;
  vec3 leaves=texture(groundMap,P.xy*.468).rgb;
  c=mix(c,leaves*vec3(.72,.646,.55),spill*.82);
  c*=.95+.086*C.r;
 `,
 ger:`
  // Continuous weathered bitumen based on the supplied WRC onboard reference.
  // No longitudinal centre joint, periodic transverse joints or per-slab IDs.
  float resurfaced=smoothstep(.36,.64,C.g+.12*(rough.g-.49));
  float wearPatch=smoothstep(.26,.76,.58*large.g+.42*streak.r);
  c*=.94+.15*variation+.12*(rough.r-.5)-.061*swept-.028*rut;
  c*=mix(.95,1.045,wearPatch)*(1.-.105*resurfaced);
  // Soft, irregular dusty verge, not a painted solid edge.
  float edgeDust=smoothstep(.73,1.015,edge+.055*(scatter-.5)+.07*(rough.g-.5));
  c=mix(c,chippings*vec3(.51,.49,.47),edgeDust*.25);
  `,
 swe:`
  // White ridges remain between dirty, compacted tracks. Rut depth varies
  // along the course and a separate transferred ice mask controls gloss.
  float groove=clamp(.77*rut+.42*swept+.24*threads+.22*(rough.b-.5),0.,1.);
  float scour=smoothstep(.15,.83,.28+.58*variation+.24*large.g);
  float dirty=groove*(.55+.56*scour)+.25*C.g;
  vec3 crust=vec3(.865,.906,.954)*(.895+.132*rough.r+.072*grain+.043*(broken-.5));
  // Repeated passes compact and glaze snow before they uncover dirt.
  // Cool packed lanes are lighter than mud; only strongly scoured patches
  // reveal the gravel bed. Ridges retain their white diffuse snow response.
  float dirtyBed=smoothstep(.61,.95,scour+.16*(large.b-.5));
  vec3 polish=mix(vec3(.638,.699,.739),vec3(.417,.403,.378),dirtyBed*.82);
  c=mix(crust,polish*(.85+.26*grain+.16*(fine.g-.5)),clamp(dirty,.0,.93));
  c*=1.-.097*threads-.079*stripes;
  c=mix(c,crust,smoothstep(.72,1.,edge+.068*(grain-.5)));
  water=.025+.164*groove+.18*C.g;
  smoothFilm=.43+.35*C.g;
 `,
 alp:`
  float ice=smoothstep(.13,.76,C.g+.24*(large.g-.5)+.19*(rough.g-.49));
  float rim=smoothstep(.74,.978,edge+.13*(rough.b-.5));
  float layerMask=clamp(rim*(.52+.69*variation)+ice*(.54+.68*broken),.0,1.);
  float dirty=smoothstep(.30,.92,.72*rut+.52*swept+.38*threads+.21*(rough.g-.49));
  float crust=clamp(layerMask*(1.-.79*dirty),0.,1.);
  vec3 base=vec3(.237,.244,.263)*(.91+.24*(grain-.5)+.155*variation-.23*rut);
  float mark=(1.-smoothstep(.031,.053+fwidth(uv.x),abs(edge-.881)))*
     (1.-smoothstep(.88,1.01,abs(mod(p.y,4.)-2.)));
  base=mix(base,vec3(.812,.813,.77),mark*(.48+.41*grain));
  c=mix(base,vec3(.56,.649,.767)*(.76+.34*grain+.16*rough.g),crust);
  water=.045+.192*ice+.122*dirty*layerMask;
  smoothFilm=.26+.48*ice;
 `};
 return `#version 300 es
precision highp float;
in vec3 P,N,C;
in vec2 uv;
uniform vec4 eye,info,drive;
uniform sampler2D mirrorTex,asphalt,grit,soil,shingleMap,roadScan,groundMap;
uniform mat4 mirror;
uniform int passKind;
out vec4 pixel;
${sceneryLight(k)}
${carShadowGLSL}
${raining?`
 // Pools are deterministic shallow basins in along-route metres. Each
 // tapered, irregular basin fits inside its own slot, so there is no hard
 // seam between slots. Neither the car nor the camera moves their edges.
 float poolRand(float x){return fract(sin(x*12.9898+78.233)*43758.5453123);}
 vec2 roadBasin(vec2 p,float side,float span,float salt,vec2 noise){
  float slot=floor(p.y/span),id=slot+salt;
  float chance=poolRand(id+2.1);
  if(chance>(side>0.?0.76:0.61))return vec2(0.);
  float roadHalf=${glFloat(width)};
  float ry=1.10+2.25*poolRand(id+5.3),rx=.34+.61*poolRand(id+10.7);
  float centerY=slot*span+ry+.4+(span-2.*(ry+.4))*poolRand(id+1.8);
  float centerX=side*(.36+(roadHalf-.36-rx-.24)*poolRand(id+3.2));
  float angle=.34*(poolRand(id+8.8)-.5),co=cos(angle),si=sin(angle);
  vec2 q=mat2(co,-si,si,co)*(p-vec2(centerX,centerY))/vec2(rx,ry);
  float shape=min(length(q),length((q-vec2(.27,.29))*vec2(1.24,1.13))+.17);
  shape+=.095*sin(q.x*9.7+q.y*4.9+id*.71)+.042*sin(q.x*17.3-q.y*8.1)+.16*(noise.x-.5)+.08*(noise.y-.5);
  float aa=clamp(fwidth(shape)*.65,.025,.12);
  return vec2(1.-smoothstep(.90-aa,1.04+aa,shape),
              1.-smoothstep(1.04-aa,1.27+aa,shape));
 }`:""}
void main(){
 vec3 ray=P-eye.xyz;
 float d=max(.001,length(ray));
 vec3 V=ray/d,n=normalize(N);
 if(n.z<.0)n=-n;
 if(passKind==1){
  vec3 cheap=sceneryDiffuse(${vec(tints[k])},incident(P,n,sceneryVisibility(P,n,passKind),.54));
  pixel=vec4(atmosphere(cheap,ray,d,passKind),d/(d+6.));return;
 }
 vec2 p=vec2(uv.x*${glFloat(width)},uv.y);
 vec3 large=texture(grit,p*vec2(.106,.029)).rgb;
 vec3 rough=texture(grit,p*vec2(.53,.136)+.497).rgb;
 vec3 streak=texture(grit,p*vec2(1.1,.023)+.2).rgb;
 vec3 fine=texture(grit,p*vec2(3.82,.174)+.03*large.rg).rgb;
 float variation=clamp(.5+(large.r-.48)*1.73+(large.b-.47)*.73,.0,1.);
 float broken=.63*large.g+.37*rough.r;
 vec2 st=P.xy*${glFloat(scale)}+.15*large.rb;
 // The 1K scan packs tangent normals in RB and photographed albedo/AO in
 // G. Retain the small grain at its true mip; the independent, larger
 // material lobe resolves groups of stones, rather than magnifying noise.
 // World metres anchor both scales. Packed snow follows the route instead
 // of painting crosswise lines on corners. Continuous phase breaks tiling.
 vec3 scan=texture(roadScan,st).rgb;
 const mat2 chipBasis=mat2(.481,.877,-.877,.481);
 vec2 chipUV=${k==="swe"?"p*vec2(.32,.156)":"chipBasis*P.xy*"+({fir:".148",fin:".176",por:".185",sar:".143",wal:".16",ger:".145",alp:".161"}[k])};
 chipUV+=vec2(.17,.419)+.19*large.gb+.055*rough.rg;
 vec3 chips=texture(roadScan,chipUV).rgb;
 // Projected metres per pixel. Keep coverage continuous as a road changes
 // angle or resolution; do not sharpen an unresolved distant surface.
 vec2 mdx=dFdx(p),mdy=dFdy(p);
 float footprintM=max(length(mdx),length(mdy));
 float visibleStone=1.-smoothstep(.026,.129,footprintM);
 float visibleBeds=1.-smoothstep(.068,.235,footprintM);
 float grain=.71*scan.g+.29*chips.g;
 vec3 chippings=texture(shingleMap,P.xy*.294+.041*rough.rg,-.3).rgb;
 float scatter=luminance(chippings)*1.32;
 // The compaction follows a pair of swept lines with satellite ruts from
 // cars taking a different line. Small displacements are anchored in metres.
 float path=.32*sin(uv.y*.059)+.091*sin(uv.y*.124)+.074*(large.b-.5);
 float lateral=p.x-path;
 float track=abs(lateral)-(.813+.082*sin(uv.y*.151));
 float band=abs(track+.113*(streak.g-.48)+.037*(fine.b-.5));
 float rut=1.-smoothstep(.099,.37,band);
 float swept=1.-smoothstep(.25,.80,band);
 float stripe=abs(abs(p.x+.24*path+.18)-1.19+.091*(streak.r-.5));
 float stripes=1.-smoothstep(.008,.098+fwidth(p.x),stripe);
 float threads=clamp((.64-fine.g)*2.5*(rut*.68+.3*swept+.19*stripes),0.,1.);
 float edge=abs(uv.x+.042*(large.g-.5)+.017*(rough.r-.5));
 vec3 c=${vec(tints[k])}*(.968+.98*(grain-.5)+.178*(rough.r-.5));
 float water=.0,smoothFilm=.0;
 ${raining?"float puddle=.0,puddleRim=.0;":""}
 ${gravel?`
  float wear=${rutWeight}*(.564+1.35*variation);
  float hard=clamp(.52*rut+.57*swept+.33*stripes+.30*threads,0.,1.);
  float deposits=smoothstep(.596,1.02,edge+.21*(rough.g-.49)+.083*(scan.g-.5));
  float loose=clamp(.205*(1.-hard)+deposits*.803+.192*variation,.0,1.);
  c*=.94+.151*variation+.16*(large.b-.48)+.21*(streak.g-.5);
  float comb=1.-smoothstep(.008,.053+fwidth(p.x)*.68,abs(abs(track+.063*(streak.g-.5))-.121));
  float sand=rut*.039+.07*swept;
  float scuff=.089*comb*(.3+variation)*(.31+.803*rough.g);
  c*=1.-wear*hard-.171*threads-.122*stripes-scuff;
  c*=.953+(.21+sand)*(.57*streak.b+.43*rough.g-.465)+.147*(chippings.r-.38);
  c*=1.-smoothstep(.75,.986,edge)*(.074+.151*variation);
  c+=vec3(.044,.037,.026)*smoothstep(.53,.78,grain)*(1.-hard);
  c=mix(c,chippings*${k==="wal"?"vec3(.90,.843,.813)":k==="fin"?"vec3(1.42,1.39,1.34)":"vec3(1.61,1.45,1.206)"},loose*${k==="sar"?".84":k==="wal"?".70":".548"});
  ${k==="por"?`
  float black=smoothstep(.34,.66,C.g+.16*(rough.g-.5)+.097*(grain-.5));
  vec3 tar=vec3(.391,.382,.379)*(.826+.34*grain+.10*variation-.173*hard);
  float paint=max((1.-smoothstep(.019,.028,abs(uv.x)))*(1.-smoothstep(1.4,1.53,abs(mod(p.y,7.)-3.5))),
               (1.-smoothstep(.013,.027,abs(abs(uv.x)-.902))));
  tar=mix(tar,vec3(.88,.877,.824),paint*(.56+.44*grain));
  c=mix(c,tar,black*(1.-deposits*.206));
  `:k==="wal"?`
  float ford=smoothstep(829.,833.,p.y)*(1.-smoothstep(846.,849.,p.y));
  float film=smoothstep(.49,.644,.47*large.b+.34*rough.g+.21*streak.r+.089*hard);
  water=clamp(.169+.18*hard+.57*film+.33*C.g+.56*ford-.35*deposits,.05,.97);
  smoothFilm=clamp(.10+.843*film+.9*ford,0.,1.);
  c*=1.-.23*film;
  float sill=1.-smoothstep(.16,.34,min(abs(p.y-831.),abs(p.y-847.)));
  c=mix(c,vec3(.526,.498,.446)*(.75+.5*grain),sill);
  c=mix(c,vec3(.501,.431,.337)*(.94+.1*broken),ford*.93);
  `:""}
 `:material[k]}
 ${raining?`
 // Rain leaves a thin irregular film everywhere and collects in lower,
 // nearly level patches. Reserve the deepest visual reflectance for pools.
 vec2 basin=max(roadBasin(p,-1.,13.5,91.7,rough.rg),
                roadBasin(p,1.,17.3,173.9,rough.gr));
 float collector=(1.-smoothstep(.88,1.02,edge))*smoothstep(.91,.985,n.z);
 ${k==="wal"?"collector*=1.-ford;":""}
 puddle=basin.x*collector;puddleRim=basin.y*collector;
 ${k==="wal"?"water=mix(water*.72,water,ford);smoothFilm=mix(smoothFilm*.81,smoothFilm,ford);":"water*=.61+.15*smoothFilm;smoothFilm*=.78;"}
 c*=1.-.29*puddleRim-.25*puddle;
 water=max(water,.985*puddle);
 smoothFilm=mix(smoothFilm,.985,puddle);
 `:""}
 // Embedded chips, recessed binder and tyre-swept beds are different
 // responses of this stage's mineral scan. There is no animated noise,
 // extra texture read, new geometry, or distant negative-LOD sharpening.
 float drySolid=${k==="wal"?"(1.-ford)*(1.-puddle)*(1.-.48*smoothFilm)":raining?"(1.-puddle)*(1.-.48*smoothFilm)":k==="alp"?"(1.-.57*crust)":k==="swe"?"(1.-.45*C.g)":"1."};
 if(visibleBeds>.001 && drySolid>.001){
 float contactBed=clamp(.61*rut+.37*swept+.08*threads,0.,1.);
 float stoneField=chips.g-.5;
 float stoneLift=smoothstep(.010,.112,stoneField);
 float cavity=smoothstep(.014,.115,-stoneField);
 float meso=visibleBeds*(stoneLift-${k==="swe"?".73":".78"}*cavity);
 // Resolved angular grains: jittered size, orientation and occupancy within
 // metre-anchored cells. Only an occasional coarse inclusion is rendered;
 // the scanned surface (not a noise field) still supplies continuous texture.
 // Both sides of the shallow facet and its contact edge integrate out with
 // pixel footprint; no flashing subpixel stones at the horizon.
 const float grainCells=${k==="fir"||k==="ger"||k==="alp"?"10.4":k==="swe"?"5.7":k==="sar"?"4.8":"6.3"};
 vec2 grid=mat2(.9397,.342,-.342,.9397)*P.xy*grainCells;
 vec2 id=floor(grid);
 vec3 h=fract(vec3(id.xyx)*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yxz+33.33);h=fract((h.xxy+h.yzz)*h.zyx);
 vec2 q=fract(grid)-(.26+.48*h.xy);
 // A sheared, chamfered profile avoids equal-sized round dots.
 q.x+=(h.z-.5)*1.12*q.y;
 vec2 rockHalf=vec2(.104+.105*h.z,.058+.079*h.x);
 float rockDist=max(max(abs(q.x)-rockHalf.x,abs(q.y)-rockHalf.y),
                    .73*abs(q.x)+.73*abs(q.y)-.66*(rockHalf.x+rockHalf.y));
 float coverage=clamp(footprintM*grainCells*.64,.013,.39);
 float grainA=1.-smoothstep(-coverage,coverage,rockDist);
 float rockPop=(1.-smoothstep(.17,.68,footprintM*grainCells))*smoothstep(.28,.81,h.y);
 float litFacet=smoothstep(-.06-coverage,.037+coverage,q.x*.76+q.y*.57+.055*(h.x-.5));
 float smallGrain=grainA*rockPop*(litFacet*1.03-.20);
 ${k==="fir"||k==="alp"||k==="por"?`
 // Open, shallow, branching weather fractures only in select stretches of
 // exposed tar. Finite, irregular lengths; no uniform road-width stripes.
 float atY=p.y*.081+2.37;
 float bend=.44*sin(atY*.81+.54*sin(atY*1.71))+.16*(rough.r-.5)+.055*(streak.g-.5);
 float trunk=p.x-.53-1.18*sin(atY*.276)+bend;
 float leg=trunk-.23-.21*sin(atY*2.73);
 float lineW=clamp(footprintM*1.23,.002,.11);
 float crack=1.-smoothstep(.010,.025+.70*lineW,abs(trunk));
 crack=max(crack,(1.-smoothstep(.005,.014+.60*lineW,abs(leg)))*smoothstep(.49,.78,rough.b));
 float paved=${k==="por"?"black":k==="alp"?"1.-crust":"1."};
 float fissure=crack*smoothstep(.47,.72,large.b+.15*(rough.r-.5))*visibleBeds*drySolid*paved;
 c*=1.-.51*fissure;
 `:""}
 ${k==="swe"?`
 // Snow breaks into rounded crumbs between the polished lanes. Crumb
 // shadows are blue-grey, not black pinholes; compacted tracks stay quiet.
 float crustRelief=visibleStone*(.49+.43*(1.-contactBed));
 c*=1.+drySolid*crustRelief*(.16*meso+.15*(scan.g-.5)+.18*smallGrain);
 `:gravel?`
 // Compression pushes angular stones into the bed. Broken aggregate accumulates
 // beside and between the ruts, instead of a flat layer of photographic grain.
 float shoulderStone=clamp(.37+.63*(1.-contactBed)+.25*deposits,0.,1.);
 c*=1.+drySolid*(meso*(.31+.33*shoulderStone)+visibleStone*(scan.g-.5)*.57+(.26+.60*shoulderStone)*smallGrain${k==="por"?"*(1.-.72*black)":""});
 `:`
 // Weathered paving reads as dark binder interrupted by exposed mineral
 // facets, not white speckle. The tyre-polished bands retain less relief.
 float hardRelief=(.78+.22*(1.-contactBed))*drySolid;
 ${k==="ger"?"hardRelief*=.53;":""}
 // The two swept contact paths compact aggregate against a crumbly rim.
 // Irregular lengths and varying lateral sweep avoid painted-on tyre stripes.
 float shoulder=1.-smoothstep(.019,.071+footprintM,abs(band-.182-.046*(streak.r-.5)));
 float patchWear=smoothstep(.30,.66,.49*rough.r+.32*large.b+.24*streak.g);
 float worn=(.15+.85*patchWear)*visibleBeds*(.14*shoulder-.155*contactBed);
 c*=1.+hardRelief*(.73*meso+.54*visibleStone*(scan.g-.5)+.61*smallGrain+worn);
 `}
 ${raining?`
 // Thin film breaks over protruding aggregate, but a standing puddle
 // carries its own smooth, uninterrupted mirror all the way across.
 water*=1.-.41*visibleStone*stoneLift*drySolid;
 `:""}
 }
 // Restore packed normals to world XY after rotating the texture lookup.
 // Lighting/shadow and the puddle mirror retain the geometric normal.
 ${k==="swe"?`
 // The normal of the packed snow grooves follows the road's own tangent
 // basis too. Use the full Jacobian; heading and camber can change along it.
 float uvDet=mdx.x*mdy.y-mdx.y*mdy.x;
 vec2 roadX=(dFdx(P.xy)*mdy.y-dFdy(P.xy)*mdx.y)*sign(uvDet);
 roadX/=max(length(roadX),.000001);
 vec2 coarseNormal=mat2(roadX,vec2(-roadX.y,roadX.x))*(chips.rb-.5);`:
 "vec2 coarseNormal=transpose(chipBasis)*(chips.rb-.5);"}
 vec2 bump=(scan.rb-.5)*(.77+.23*visibleStone)+coarseNormal*(.34+.56*visibleStone*drySolid);
 vec3 micro=normalize(n+vec3(bump*(1.-.938*smoothFilm),0.));
 float shadow=sceneryVisibility(P,n,passKind);
 c=sceneryDiffuse(c,incident(P,micro,shadow,.16));
 ${wet?`
  float glance=pow(clamp(1.-abs(dot(V,n)),0.,1.),3.);
  if(passKind==0&&water>.018){
   vec4 reflected=mirror*vec4(P,1.);
   vec2 coord=reflected.xy/max(reflected.w,.01)*.5+.5;
   vec2 ripple=.037*bump+.044*(rough.rg-.5)+.097*(large.rb-.5);
   ${k==="wal"?`ripple+=.019*vec2(sin(P.x*18.+info.x*3.),sin(P.y*15.-info.x*3.7))*ford;`:""}
   ${raining?`
    // Small independent rain-drop rings affect the mirror normal only.
    // The basin locations and boundaries never animate or swim.
    vec2 dropCell=floor(P.xy*2.4),drop=fract(P.xy*2.4)-.5;
    float phase=poolRand(dot(dropCell,vec2(17.2,47.9)))*6.283185;
    float radius=length(drop),wave=sin(37.*radius-7.1*info.x+phase);
    vec2 waveNormal=drop/max(.08,radius)*wave*(1.-smoothstep(.34,.70,radius));
    ripple=mix(ripple,.027*waveNormal,.94*puddle);
   `:""}
   vec2 at=clamp(coord+ripple*vec2(.57,1.)*(1.-.87*smoothFilm),.002,.998);
   float level=2.95-2.47*smoothFilm;
   vec2 dy=vec2(0.,.002+.012*(1.-smoothFilm));
   vec3 env=.50*textureLod(mirrorTex,at,level).rgb+.25*(textureLod(mirrorTex,at+dy,level).rgb+textureLod(mirrorTex,at-dy,level).rgb);
   float strength=water*(.27+.73*glance);
   ${raining?`
   float waterFresnel=.0204+.9796*pow(clamp(1.-abs(dot(V,n)),0.,1.),5.);
   // The clear thin film sees the road beneath. Mud-coloured absorption and
   // uneven bottom preserve dark edges; no featureless white paint patches.
   vec3 floorTint=c*vec3(.79,.77,.73);
   c=mix(c,floorTint,puddle*.52);
   strength=mix(strength*.72,clamp(.095+.80*waterFresnel,.095,.88),puddle);
   env=mix(env,env*vec3(.91,.895,.85),puddle*.45);
   `:""}
   ${k==="fir"?`strength*=1.-.31*smoothstep(.38,.84,dot(env,vec3(.2126,.7152,.0722)))*(1.-.59*puddle);`:""}
   ${k==="wal"?"strength*=1.-.24*ford;":""}
   float reflectWeight=clamp(strength,.0,.94)*smoothstep(.01,.45,reflected.w);
   #ifdef RALLY_HDR
   c=sqrt(mix(c*c,env*env,reflectWeight));
   #else
   c=mix(c,env,reflectWeight);
   #endif
   c+=${k==="alp"?".0025":raining?".006":".023"}*water;
  }
  ${k==="alp"?`c+=headlamps(P)*(.012+.049*water+.038*pow(max(0.,grain),4.));`:
    `vec3 H=normalize(sunlight-V);c+=keyLight*(.034+.29*water)*shadow*pow(max(.0,dot(H,micro)),24.);`}
 `:""}
 ${k==="fir"?`
 // Wet sky reflections can read violet even when green equals red.
 // Preserve foliage and edge debris, compress sky chroma toward neutral.
 float blueCast=smoothstep(.0,.032,c.b-min(c.r,c.g));
 float skyMask=blueCast*(1.-smoothstep(.015,.085,c.g-c.r));
 float luminance=dot(c,vec3(.2126,.7152,.0722));
 vec3 slate=luminance*vec3(.985,1.006,.987);
 c=mix(c,slate,max(.50*water*(1.-spill)*(1.-.58*puddle),skyMask));
 `:""}
 if(passKind==0)c=footprint(c,P,shadow);
 pixel=vec4(atmosphere(c,ray,d,passKind),passKind==1?d/(d+6.):1.);
}`;
}

const houseMaterials=`   }else if(tag==22||tag==27){
    // Physical timber panel UVs (metres) and scanned weathered painted wood.
    vec2 q=vec2(uv.x*.58,uv.y*.58);
    vec3 sampleWood=houseDetail(q,0);
    float weather=texture(grit,uv*vec2(1.04,.39)+P.xy*.051).g;
    float waterline=texture(grit,uv*vec2(5.7,.29)+P.xy*.014).r;
    float boardId=floor(uv.x/(tag==27?.16:.188));
    float board=.95+.11*fract(sin(boardId*127.21+floor(P.x*.12))*43758.54);
    // Fine seams and grain are already part of the real scan. Grime follows
    // gravity; fibre exposure remains restricted to weathered worn flecks.
    c=C*board*(.66+.68*sampleWood.g)*(.93+.15*weather);
    float chip=smoothstep(.66,.82,weather)*smoothstep(.16,.31,.5-sampleWood.g);
    c=mix(c,vec3(.36,.285,.195)*(.72+.55*sampleWood.g),chip*(tag==27?.25:.32));
    float run=smoothstep(.56,.82,waterline)*(1.-smoothstep(.46,3.1,uv.y));
    c*=1.-.20*run*(.39+.61*houseWetness);
    float moss=houseMoss(uv,P,n,sampleWood.g,.45);
    c=mix(c,vec3(.23,.255,.092)*(.68+.54*sampleWood.g),moss*.48);
    n=houseRelief(n,P,q,sampleWood,.25);
   }else if(tag==23||tag==28){
    // Real rough fieldstone and mortar with subdued, irregular moss in joints.
    vec2 q=uv*vec2(.61,.61);
    vec3 tile=houseDetail(q,1);
    float weather=texture(grit,uv*.52+P.xy*.032).r;
    c=C*(.57+.89*tile.g)*(.84+.24*weather);
    float moss=houseMoss(uv,P,n,tile.g,tag==28?1.:.70);
    c=mix(c,vec3(.228,.268,.100)*(.62+.78*tile.g),moss*(tag==28?.76:.52));
    n=houseRelief(n,P,q,tile,.35);
   }else if(tag==24||tag==47){
    // Regional roof slate / terracotta, weathered and chipped (real scan).
    // The exported roof and eaves are geometry; the material adds fine relief.
    int which=tag==47||houseSlate?3:2;
    vec2 q=uv*(which==3?.70:.61);
    vec3 scan=houseDetail(q,which);
    float grain=texture(grit,uv*.43+P.xy*.035).r;
    float patina=smoothstep(.46,.78,grain)*smoothstep(.18,.55,1.-scan.g);
    c=C*(.59+.83*scan.g)*(.86+.24*grain);
    c=mix(c,c*vec3(.79,.86,.68),patina*(.19+.45*houseWetness));
    float moss=houseMoss(uv,P,n,scan.g,.58);
    c=mix(c,vec3(.22,.25,.098)*(.65+.55*scan.g),moss*.37);
    n=houseRelief(n,P,q,scan,.31);
   }else if(tag==46){
    // Standing-seam / painted galvanized metal roofing, not the guardrail tag.
    vec2 q=uv*vec2(.52,.50);
    vec3 metal=houseDetail(q,5);
    float grime=texture(grit,vec2(uv.x*1.5,uv.y*.27)+P.xy*.013).g;
    c=C*(.73+.55*metal.g)*(.85+.22*grime);
    float rust=smoothstep(.57,.81,grime)*smoothstep(.17,.45,.51-metal.g);
    c=mix(c,vec3(.285,.218,.146)*(.80+.45*metal.g),rust*.35);
    n=houseRelief(n,P,q,metal,.19);
    float glint=.055+.15*pow(1.-abs(dot(normalize(ray),n)),4.);
    vec3 reflected=tourLandscape(reflect(normalize(ray),n));
    c=mix(c,reflected,glint);
   }else if(tag==25){
    // Genuine recessed panes: Fresnel reflection, finer grime at the sill,
    // mostly dark glass at normal incidence rather than pasted sky mirror.
    float angle=1.-abs(dot(normalize(ray),normalize(n)));
    vec3 refl=tourLandscape(reflect(normalize(ray),normalize(n)));
    float streak=texture(grit,uv*vec2(2.8,.39)+P.xy*.03).r;
    float fog=smoothstep(.47,.77,streak)*(1.-smoothstep(.0,1.35,uv.y));
    c=mix(C*.70,refl,.14+.53*pow(angle,3.0))*(.90+.15*streak);
    c=mix(c,vec3(.35,.36,.32),fog*.08);
   }else if(tag==26){
    // Timber trim and joinery preserve their light accent colours but have
    // worn fibres and slight dirt at edges; no flat plastic-white.
    vec2 q=uv*vec2(1.12,.84);
    vec3 sampleWood=houseDetail(q,0);
    float grain=texture(grit,uv*.63+P.xy*.025).r;
    c=C*(.78+.42*sampleWood.g)*(.92+.14*grain);
    n=houseRelief(n,P,q,sampleWood,.14);
`;
function terrainMaterial(k){
 const turf={
  fir:[[.115,.181,.072],[.30,.324,.145]],fin:[[.163,.274,.091],[.492,.617,.228]],
  por:[[.22,.32,.089],[.58,.58,.228]],sar:[[.20,.252,.114],[.61,.498,.32]],
  wal:[[.14,.259,.099],[.47,.5,.208]],ger:[[.191,.31,.095],[.56,.553,.27]],
  swe:[[.66,.738,.817],[.946,.972,.99]],alp:[[.28,.248,.179],[.522,.494,.462]]
 }[k];
 const dirt={fin:[.632,.573,.486],por:[.682,.539,.383],sar:[.679,.538,.411],
  wal:[.347,.303,.256],fir:[.244,.197,.144],ger:[.467,.438,.365],swe:[.513,.527,.531],alp:[.375,.372,.362]}[k];
 return `
  vec3 landSample=texture(groundMap,P.xy*${k==="fir"?".46":k==="sar"?".236":k==="swe"?".282":".086"}).rgb;
  vec3 gr=texture(grit,P.xy*.046).rgb;
  vec3 clods=texture(shingleMap,P.xy*.369+.069*gr.rg).rgb;
  vec3 grain=texture(grit,P.xy*1.36).rgb;
  // Actual scan detail at a second rotated scale; break the huge repeated
  // landscape texel into metre-sized soil, leaf litter and rock mottling.
  vec2 diagonal=mat2(.782,.623,-.623,.782)*P.xy;
  vec3 detail=texture(groundMap,diagonal*${k==="fir"?".68":k==="swe"?".94":k==="alp"?".72":".49"}+.116*gr.rb).rgb;
  vec3 soilDetail=texture(soil,P.xy*.71+.078*gr.gb).rgb;
  float coarse=luminance(landSample),detailLum=luminance(detail);
  float soilLum=luminance(soilDetail);
  float ground=clamp(.53+1.15*(gr.g-.5)+.66*(gr.r-.5)+.42*(grain.g-.5),.035,.972);
  float turfMask=smoothstep(.03,.912,ground+.77*(coarse-.37));
  float steep=1.-smoothstep(.58,.96,abs(n.z));
  float path=uv.x+(grain.g-.49)*.32+(gr.g-.47)*.81;
  float erosion=clamp(steep*.92+.40*smoothstep(.53,.91,gr.b)+.19*ground,0.,1.);
  float exposed=max(erosion,1.-smoothstep(.0,${k==="wal"?".68":k==="sar"?"1.236":".468"},path));
  vec3 base=mix(${vec(turf[0])},${vec(turf[1])},turfMask);
  vec3 earth=${vec(dirt)}*(.63+.868*luminance(clods)+.31*(grain.g-.5));
  c=base*(.584+.942*coarse+.404*(grain.r-.5));
  c=mix(c,earth,exposed);
  ${k==="swe"?`
   float plough=smoothstep(.031,1.06,path+.48*(grain.g-.5));
   float dirty=(.33+.56*smoothstep(.33,.79,gr.g))*(1.-plough);
   c=mix(vec3(.875,.92,.965)*(.82+.192*coarse+.141*(grain.r-.5)),earth,dirty*.81);
   c*=.852+.153*smoothstep(.0,1.23,uv.x)+.074*(gr.r-.5);
  `:k==="fir"?`
   c=mix(c,landSample*(.54+.31*ground),.51+.43*(1.-smoothstep(.035,.571,path)));
   c*=.772+.198*C.r;
  `:k==="alp"?`
   float crust=smoothstep(.44,.763,gr.b+.24*(grain.g-.51)+.21*(1.-steep));
   c=mix(c,vec3(.76,.826,.879)*(.78+.34*grain.g),crust);
  `:k==="wal"?`
   c*=vec3(.968,.952,.91);
   float pool=smoothstep(829.,833.,uv.y)*(1.-smoothstep(844.,849.,uv.y));
   c=mix(c,vec3(.57,.522,.432)+.107*(grain.g-.46),pool*(1.-smoothstep(.18,1.4,path)));
  `:k==="sar"?`
   c=mix(c,landSample*vec3(1.225,1.29,1.334),.25+.31*turfMask);
  `:""}
  if(steep>.035${k==="swe"?"&&path>4.65":""}){
   vec3 stone=tourTri(rockMap,P,n,.32);
   c=mix(c,stone*vec3(1.086,1.01,.96)*(.87+.237*grain.r),steep*.82);
  }
  c*=.903+.176*(gr.r-.5)+.081*abs(n.z);
  // Mineral/organic colour variation follows world-space exposure rather
  // than the viewer, and remains identical in the local car probe/mirror.
  float broad=.51+.19*sin(P.x*.113+P.y*.177)+.20*sin(P.x*.031-P.y*.051+1.7);
  float duff=smoothstep(.47,.81,gr.r*.45+gr.g*.32+.31*broad+.18*(soilLum-.5));
  ${k==="swe"?`
   vec3 crystals=mix(vec3(.67,.734,.79),vec3(.99,.997,1.),smoothstep(.34,.76,detailLum));
   c=mix(c,c*crystals*(1.14+.10*grain.b),.41);
   c*=.91+.15*smoothstep(.14,.84,broad);
  `:k==="alp"?`
   c=mix(c,c*(.81+.42*detailLum),.54);
   float scree=smoothstep(.42,.78,gr.g+.24*steep);
   c=mix(c,detail*vec3(1.03,1.0,.93)*.87,scree*steep*.38);
  `:k==="sar"||k==="por"?`
   vec3 dry=mix(vec3(.31,.265,.172),vec3(.66,.555,.36),soilLum);
   c=mix(c,dry*(.77+.32*detailLum),duff*(.28+.23*exposed));
   c*=.82+.38*detailLum+.13*broad;
  `:k==="fir"?`
   // Damp leaf litter and roots alternate with moss between forest trees.
   vec3 litter=mix(vec3(.12,.101,.066),vec3(.34,.24,.129),smoothstep(.18,.73,detailLum));
   c=mix(c,litter,duff*.44);
   c*=.79+.39*detailLum+.10*soilLum;
  `:`
   vec3 humus=mix(vec3(.15,.105,.058),vec3(.36,.281,.124),soilLum);
   c=mix(c,humus,duff*(.24+.24*exposed));
   c*=.80+.35*detailLum+.17*broad;
   c=mix(c,landSample*vec3(.91,1.13,.88)*(.68+.28*detailLum),.24*turfMask*(1.-steep));
  `}
  // Preserve individual leaf edges, mineral clusters and clumps at the near
  // verge, where the earlier wide colour blends lost their local contrast.
  // Reuse the two independently oriented scans above. No screen-space noise,
  // negative mip bias, or additional fragment fetch is involved.
  vec2 grdX=dFdx(P.xy),grdY=dFdy(P.xy);
  float bankCoverage=1.-smoothstep(.030,.162,max(length(grdX),length(grdY)));
  float mineral=luminance(clods);
  float actualEdge=clamp((detailLum-coarse)*1.17+(mineral-.37)*(.24+.32*exposed),-.28,.38);
  c*=1.+bankCoverage*actualEdge*${k==="swe"?".29":k==="fir"?".91":k==="alp"?".54":".72"};
  // Relief from the actual filtered scan height response, evaluated in the
  // surface tangent plane. Smooth shoulder with distance; no displaced road,
  // new collision or noisy screen-space normals. Near per-pixel rock/soil
  // gradients help the existing sun reveal material relief on shallow banks.
  if(passKind==0&&d<70.){
   float height=(detailLum-.5)*${k==="swe"?".034":k==="sar"||k==="alp"?".082":".057"}+(soilLum-.5)*.025+(grain.r-.5)*.013;
   vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,n),r2=cross(n,dx);
   float determinant=dot(dx,r1);
   vec3 grad=sign(determinant)*(dFdx(height)*r1+dFdy(height)*r2)/max(abs(determinant),.00035);
   float weight=1.-smoothstep(30.,70.,d);
   n=normalize(n-clamp(grad,vec3(-.38),vec3(.38))*weight);
  }
 `;
}
function foliageColour(k){
 const tint={fir:[.77,.86,.79],fin:[.98,1.108,.88],por:[1.105,1.072,.816],
  sar:[1.12,1.04,.827],wal:[.99,1.092,.832],ger:[.994,1.069,.838],
  swe:[.728,.773,.754],alp:[.82,.844,.765]}[k];
 return `
  c*=${vec(tint)};
  float brightness=luminance(c);
  // Rich needle greens, subtler silver-green leaf tops: a more botanical
  // response without increasing global saturation or flattening the crown.
  c=mix(c,vec3(brightness)*vec3(.83,1.04,.84),.13);
  c=mix(vec3(brightness),c,.89);
  // Leaf interiors are cooler, sunlit tips warm, and the world-space
  // root-scale mosaic avoids a forest of identical green silhouettes.
  float tintPatch=textureLod(grit,P.xy*.034+P.z*.011,1.7).g;
  float tip=smoothstep(.13,.48,brightness);
  c*=mix(vec3(.82,.93,.93),vec3(1.07,1.04,.94),tip);
  c*=.90+.16*tip+.11*(tintPatch-.5);
  ${k==="swe"?`
   float snowGrain=texture(grit,P.xy*.304+P.z*.083).r;
   // Snow settles preferentially on upward branchlets; dark gaps and
   // trunks remain visible even inside a heavily frosted crown.
   float frost=smoothstep(.16,.51,brightness+.072*max(n.z,0.)+.205*(snowGrain-.46));
   vec3 cap=vec3(.866,.903,.92)*(.89+.19*snowGrain);
   c=mix(c,cap,.92*frost);
  `:k==="wal"?`
   c=mix(c,c*vec3(1.4,1.,.81),smoothstep(.52,.72,texture(grit,P.xy*.072).r)*.58);
  `:k==="fir"?`
   float autumn=smoothstep(.53,.72,texture(grit,P.xy*.052+.4).g);
   c=mix(c,vec3(1.56,.731,.192)*brightness,.86*autumn);
  `:""}
 `;
}
function trackside(k){
 return `
 }else if(tag==20){
  float grain=texture(grit,P.xy*1.587+P.z*.73).g;
  c=C*(.92+.178*grain);
 }else if(tag==21){
  vec3 albedo=tourTri(rockMap,P,n,.47);
  vec3 pores=tourTri(shingleMap,P,n,1.105);
  c=C*(.32+1.25*albedo+.41*pores);
  c*=.82+.19*max(n.z,.0);
 }else if(tag==30){
  vec4 fan=texture(peopleMap,uv,-.23);
  if(fan.a<.365)discard;
  c=fan.rgb*C*(.91+.09*smoothstep(.006,.34,1.-fract(uv.y*2.)));
  ${k==="alp"?"c*=2.46;":""}
  n=vec3(0.,0.,1.);
 }else if(tag==31){
  // Corrugated crash barrier, including a grazing sky reflection.
  float grain=texture(grit,uv*vec2(.51,1.7)).b;
  float glint=.076+.47*pow(1.-abs(dot(n,ray/d)),3.);
  c=mix(C*(.73+.38*grain),tourLandscape(reflect(ray/d,n)),glint);
  // The steel is not self-emissive. A restrained return appears only
  // where beams actually reach the facing rail; avoid blown white strips.
  c+=min(headlamps(P),vec3(2.))*.016;
 }else if(tag==32){
  c=mix(C,vec3(.895,.884,.85),step(.5,fract(uv.x*2.2+uv.y*.42)));
 }else if(tag==33){
  vec2 net=uv*vec2(17.,12.);
  float strand=min(abs(fract(net.x)-.5),abs(fract(net.y)-.5));
  float meshWidth=.075+.23*smoothstep(18.,67.,d);
  if(strand>meshWidth)discard;
  c=C;
 }else if(tag==34){
  // Each midline tip lies further along +U than its two arms.
  float arrow=fract(uv.x*3.+.66*abs(uv.y-.5));
  c=dot(n,ray)<0.?mix(C,vec3(.914,.912,.87),step(.5,arrow)):vec3(.42,.43,.42);
 }else if(tag==35){
  // Jump distance marker. Values 15 to 40 in 5 m increments.
  float number=floor(C.r+.5),col=step(.5,uv.x);
  int digit=int(mix(floor(number*.1),mod(number,10.),col));
  int bits=digit==1?6:digit==2?91:digit==3?79:digit==4?102:digit==5?109:63;
  vec2 q=vec2(fract(uv.x*2.),uv.y);
  int horizontal=q.y>.68?1:q.y<.32?8:64;
  int vertical=q.x>.5?(q.y>.5?2:4):(q.y>.5?32:16);
  float y=abs(q.y-.50);
  bool lit=(((bits&horizontal)!=0)&&min(y,abs(y-.322))<.058&&abs(q.x-.5)<.327)||
           (((bits&vertical)!=0)&&abs(abs(q.x-.5)-.246)<.082&&y<.331);
  c=lit||uv.y>.904?vec3(.031,.038,.049):vec3(.923,.916,.868);
 }else if(tag==36){
  vec3 rough=tourTri(rockMap,P,n,.623);
  vec2 course=uv/vec2(.388,.211);
  course.y+=(rough.g-.48)*.56;
  course.x+=floor(course.y)*.37+(rough.r-.5)*.54;
  vec2 joint=abs(fract(course)-.5);
  float rim=max(joint.x,joint.y);
  float stone=fract(sin(dot(floor(course),vec2(83.67,22.91)))*8967.);
  c=C*(.41+1.36*rough)*(.78+.46*stone)*(1.-.49*smoothstep(.37,.50,rim));
 }else if(tag==37){
  c=C*(.76+.35*texture(grit,uv).r)+headlamps(P)*C*.74;
 }else if(tag==38){
  c=C;
 }else if(tag==39){
  vec2 pos=uv-.5;
  float r=length(pos);
  if(r>.494)discard;
  c=mix(vec3(.934,.93,.89),C,smoothstep(.361,.39,r));
 }else if(tag==43){
  c=C+vec3(.274);
 }else if(tag==44){
  // Weathered stucco: actual cracked plaster scan, damp base/olive stains.
  vec2 q=uv*.58;vec3 plaster=houseDetail(q,4);
  float streak=texture(grit,uv*vec2(1.77,.145)+P.xy*.02).r;
  c=C*(.63+.75*plaster.g)*(.87+.27*streak);
  float moss=houseMoss(uv,P,n,plaster.g,.93);
  c=mix(c,vec3(.23,.25,.10)*(.72+.55*plaster.g),moss*.61);
  c*=1.-.15*smoothstep(.58,.81,streak)*(1.-smoothstep(.2,2.1,uv.y));
  n=houseRelief(n,P,q,plaster,.28);
 }else if(tag==41){
  float seam=sin(uv.y*123.+2.*sin(uv.x*6.283));
  c=C*(.92+.062*seam+.173*texture(grit,uv*2.).r);
 }else if(tag==40){
  // Painted gate and raised marker faces.
  float gritTone=texture(grit,P.xz*1.708+P.y).g;
  c=C*(.925+.137*gritTone);
 `;
}
function shade(program,src,stage){
 const k=stage?.typ||"fir",night=k==="alp";
 // Only the cockpit opts into this block. The fragment template’s neutral
 // fallback can still be compiled independently by the legacy shader check.
 if(program==="Cockpit")return src.replace("// FIR_CABIN_STAGE_PROFILE",
  "#define FIR_CABIN_STAGE_LIGHT 1\n"+sceneryLight(k)+"\nconst bool cabinNight="+(night?"true":"false")+";");
 if(program==="Asphalt")return roadShader(k);
 if(program==="Clouds")return `#version 300 es
precision highp float;
in vec3 ray;
uniform vec4 eye,info;
out vec4 pixel;
${sceneryLight(k)}
${k!=="alp"?`
uniform sampler2D skyRadiance;
uniform int skyCapture;
vec3 capturedOvercast(vec3 r){
 float phi=atan(r.y,r.x),el=asin(clamp(r.z,-1.,1.));
 vec2 uv=vec2(${glFloat(climates[k][5])}+phi*.15915494,clamp(.5-(el-${k==="wal"?".061":k==="por"?".033":k==="sar"?".038":k==="swe"?".024":".014"})*.31830989,.004,.996));
 vec3 encodedSky=textureLod(skyRadiance,uv,.15).rgb;
 vec3 light=encodedSky*encodedSky*6.;
 ${["fin","por","sar","swe"].includes(k)?`// Preserve the authored key-sun position, not the source photo's disk.
 float toward=max(0.,dot(r,sunlight));
 light+=keyLight*(1.45*pow(toward,2200.)+.08*pow(toward,96.));`:""}
 // Ground below the horizon remains supplied by the actual local scene.
 return mix(tourLandscape(r),pow(max(light,vec3(0.)),vec3(1./2.2)),smoothstep(-.075,.065,r.z));
}`:""}
void main(){vec3 r=normalize(ray);vec3 colour=tourLandscape(r);
${k!=="alp"?`
#ifdef RALLY_HDR
 if(skyCapture!=0){vec3 hdrSky=capturedOvercast(r);float weight=skyCapture==2?.47:${k==="fir"||k==="wal"?".81":".64"};colour=sqrt(mix(colour*colour,hdrSky*hdrSky,weight));}
#endif`:""}
pixel=vec4(colour,1.);}`;
 if(program==="Forest edge")return `#version 300 es
precision highp float;
in vec3 P,C,leafNormal;
in vec2 uv;
flat in int tuft;
flat in float coverAlpha,crownRepeat,profileFade;
uniform vec4 eye,drive,plane,info;
uniform int passKind;
uniform sampler2D forestMap,vergeMap,grit,trees,groundMap;
out vec4 pixel;
${sceneryLight(k)}
void main(){
 if(coverAlpha<.9999){
  ivec2 p=ivec2(gl_FragCoord.xy);
  int a=2*((p.x^p.y)&1)+(p.y&1),b=2*(((p.x^p.y)>>1)&1)+((p.y>>1)&1);
  if((float(4*a+b)+.5)/16.>=coverAlpha)discard;
 }
 if(passKind==2&&dot(plane.xyz,P)<plane.w-.023)discard;
 vec3 ray=P-eye.xyz;
 float d=max(.01,length(ray));
 vec4 m;
 if(tuft==2){
  vec2 atlas=uv*4.,cell=floor(atlas),shape=(fract(atlas)-.025)/.95,
   local=shape*crownRepeat;
  vec2 tile=floor(local),f=fract(local);
  float hash=fract(sin(dot(tile+cell*12.7,vec2(12.9898,78.233)))*43758.5453);
  int original=int(cell.x+4.*cell.y),selected=original<4?int(floor(hash*4.)):
   original>=10?10+int(floor(hash*2.)):4+int(floor(hash*6.));
  // Rotate/mirror a smaller real bough image in each tile, using
  // unwrapped UV gradients to prevent tile-boundary mipmap shimmer.
  vec2 gx=dFdx(local)*.238,gy=dFdy(local)*.238;
  if(hash<.50){f.x=1.-f.x;gx.x=-gx.x;gy.x=-gy.x;}
  if(hash>.75){f=f.yx;gx=gx.yx;gy=gy.yx;}
  vec2 coord=(vec2(selected%4,selected/4)+.025+f*.95)*.25;
  m=textureGrad(trees,coord,gx,gy);
  // An organic ellipse boundary rather than the rectangular card outline.
  // Also attenuate a grazing sheet's subpixel side before it becomes a
  // bright blade. Other branch angles remain visible; geometry is fixed.
  float edge=1.-smoothstep(.68,.99,length(shape*2.-1.));
  float facing=smoothstep(.055,.30,abs(dot(normalize(leafNormal),normalize(-ray))));
  m.a*=edge*facing;
 }else{
  m=tuft==1?texture(vergeMap,uv,-.48):texture(forestMap,uv,-.43);
  if(tuft==0)m.a*=profileFade;
 }
 // No switching between competing geometry at a distance threshold.
 if(m.a<(tuft==1?.217:tuft==2?.245:.32))discard;
 vec3 n=normalize(leafNormal);
 vec3 c=C*m.rgb;
 if(tuft!=1){${foliageColour(k)}}
 float shadow=sceneryVisibility(P,n,passKind);
 float blade=smoothstep(.046,.46,m.g)*m.a;
 vec3 flux=incident(P,n,shadow,tuft==1?.83:.52);
 if(passKind==0)flux+=scanBounce(textureLod(groundMap,P.xy*.12,3.).rgb,n,shadow);
 // Real alpha-cut foliage, not a glowing outline: scatter appears inside
 // the blade where light arrives from behind, not in bark or sky pixels.
 if(tuft!=1)flux+=leafFlux(n,ray/d,shadow,blade);
 c=sceneryDiffuse(c,flux);
 pixel=vec4(atmosphere(c,ray,d,passKind),passKind==1?d/(d+6.):1.);
}`;
 if(program==="Forest floor"||program==="Foliage"){
  const plants=program==="Foliage";
  // Separate shaders keep the ground material branches out of the leaf
  // overdraw. Trunk bark and the existing folded bough atlases are reused.
  const before=src.indexOf(" if(tag==3){"),start=src.indexOf(" }else if(tag==2){",before);
  const end=src.indexOf(" }else if(tag==5){",start),tail=src.indexOf(" float value=dot(c,",end);
  if(before<0||start<0||end<0||tail<0)throw Error("Unexpected stage material template");
  const body=plants?src.slice(before,start).replace(" }else if(tag==4){",foliageColour(k)+" }else if(tag==4||tag==44||tag==45){")+
   `
    if(tag==44||tag==45){
     // Silver birch has white papery bark with lenticels; aspen carries
     // a smokier smooth grey. Dark branch scars remain visible at the base.
     vec3 fibres=texture(grit,uv*vec2(.63,.11)+.17).rgb;
     vec3 shortGrain=texture(grit,uv*vec2(1.62,.077)+.46).rgb;
     float paperCracks=smoothstep(.57,.76,fibres.r)*smoothstep(.39,.65,fibre.g);
     // Separate irregular horizontal lenticels. A hashed/offset cell
     // controls each scar so circumferential bark rings cannot form.
     vec2 cell=vec2(uv.x*7.,uv.y*5.7);
     vec2 ij=floor(cell),q=fract(cell);
     float seed=fract(52.982*fract(dot(ij,vec2(.06711056,.00583715))));
     vec2 loc=vec2(.24+.52*seed,.20+.61*fract(seed*7.63));
     vec2 p=q-loc;
     float barkAA=clamp(max(fwidth(cell.x)*.10,fwidth(cell.y)*.45),.009,.21);
     float stroke=max(abs(p.x)-(.09+.26*seed),
                      abs(p.y+.14*p.x+.061*(fibres.r-.5))-(.012+.08*seed*seed));
     float lenticel=(1.-smoothstep(-barkAA,barkAA,stroke))*smoothstep(.11,.35,seed);
     float oldScars=smoothstep(.45,.74,fibres.g+.19*(fibre.r-.45))*smoothstep(.28,.61,grain);
     float foot=exp(-uv.y*.71);
     vec3 paper=tag==44?vec3(.76,.77,.71):vec3(.53,.56,.47);
     vec3 cork=vec3(.15,.14,.12)*(.53+.72*furrow);
     float patchiness=.82+.30*grain+.16*(fibres.b-.50);
     c=mix(paper*(.68+.46*furrow+.11*grain)*patchiness,cork,max(.87*oldScars,.98*lenticel)*(.64+.36*fibres.g));
     c=mix(c,cork,.48*foot+.35*paperCracks);
    }else{
     // Rough plated Scots-pine bark stays brown, with a muted mossy
     // foot. Visible upper trunk cannot pick up the foliage's green tint.
     float neutral=luminance(c);
     c=mix(c,vec3(neutral)*vec3(1.24,.86,.67),.56);
    }
   }else{c*=.683;}
   `:`
   // Terrain vertex channels encode material masks/light, NOT display RGB.
   // Use identical textured earth/snow/grass on the main, mirror and probe
   // passes. Otherwise saturated metadata appears as false reflections.
   if(tag==2){
    ${terrainMaterial(k)}
   ${houseMaterials}
   ${trackside(k)}
   ${src.slice(end,tail)}`;
  return src.slice(0,before).replace("void main(){",`
uniform sampler2D groundMap,shingleMap,rockMap,peopleMap;
${sceneryLight(k)}
${plants?"":carShadowGLSL}

uniform sampler2D houseScan;
const float houseWetness=${({fir:.93,fin:.57,por:.38,sar:.22,alp:.48,swe:.22,ger:.67,wal:.91}[k]).toFixed(3)};
const bool houseSlate=${k==="alp"||k==="wal"?"true":"false"};
vec3 houseDetail(vec2 q,int tile){
 vec2 cell=vec2(float(tile%3),float(tile/3));
 vec2 atlas=vec2(3.,2.);
 vec2 coord=(cell+(vec2(16.)+fract(q)*480.)/512.)/atlas;
 vec2 span=vec2(480./512.)/atlas;
 // Derivatives of unwrapped local UV keep seams stable, not mip jump.
 vec2 gx=dFdx(q),gy=dFdy(q);
 float farFade=smoothstep(.09,.25,max(length(gx),length(gy)));
 return mix(textureGrad(houseScan,coord,gx*span,gy*span).rgb,vec3(.5),farFade);
}
vec3 houseRelief(vec3 n,vec3 position,vec2 q,vec3 scan,float amount){
 vec3 dx=dFdx(position),dy=dFdy(position);
 vec2 ux=dFdx(q),uy=dFdy(q);
 float det=ux.x*uy.y-ux.y*uy.x;
 if(abs(det)<1e-8)return n;
 vec3 T=normalize((dx*uy.y-dy*ux.y)*sign(det)+vec3(1e-9));
 vec3 B=normalize((dy*ux.x-dx*uy.x)*sign(det)+vec3(1e-9));
 vec2 slope=(scan.rb-.5)*2.*amount;
 return normalize(n+T*slope.x+B*slope.y);
}
float houseMoss(vec2 local,vec3 point,vec3 n,float detail,float strength){
 // Stable irregular colonies at the damp foot and on less insolated faces.
 // Location is in world metres, not camera-space. Mix actual dark scan
 // relief and several scales of the existing scanned organic grit.
 float shade=1.-max(0.,dot(n,sunlight));
 float foot=1.-smoothstep(.14,1.9,max(0.,local.y));
 vec3 m=texture(grit,point.xy*.65+point.z*.22).rgb;
 float tiny=texture(grit,local*vec2(2.2,1.47)+point.xy*.015).g;
 float colonies=smoothstep(.51,.78,.45*m.g+.35*m.r+.25*tiny+.20*(1.-detail)+.10*shade);
 float damp=(.19+.81*foot)*(.28+.72*shade)*houseWetness;
 return clamp(colonies*damp*1.45*strength,0.,.85);
}

vec3 tourTri(sampler2D tex,vec3 p,vec3 n,float scale){
 vec3 w=pow(abs(n)+vec3(.01),vec3(5.));w/=max(.001,w.x+w.y+w.z);
 return texture(tex,p.yz*scale).rgb*w.x+texture(tex,p.xz*scale).rgb*w.y+texture(tex,p.xy*scale).rgb*w.z;
}
void main(){`)+body+`
 vec3 normal=tag==2&&n.z<.0?-n:n;
 float direct=sceneryVisibility(P,normal,passKind);
 vec3 flux=incident(P,normal,direct,${plants?"tag==3?.76:.30":"tag==30?.82:.19"});
 if(passKind==0||passKind==1)flux+=scanBounce(textureLod(groundMap,P.xy*.12,3.).rgb,normal,direct);
 ${plants?"if(tag==3)flux+=leafFlux(normal,ray/max(d,.001),direct,smoothstep(.034,.40,luminance(c)));":""}
 c=sceneryDiffuse(c,flux);
 ${night?`
  if(tag==25)c+=C*vec3(5.6,2.18,.65)*(.72+.18*texture(grit,P.xy).g);
  if(tag==37)c+=C*headlamps(P)*.68;
 `:""}
 if(tag==38)c=C;
 ${plants?"":"if(tag==2&&passKind==0)c=footprint(c,P,direct);"}
 pixel=vec4(atmosphere(c,ray,max(.001,d),passKind),passKind==1?d/(d+6.):1.);
}`;
 }
 if(program==="Windscreen"){
  if(!stage?.world&&!stage?.rain&&k!=="fir"){
   src=src.replace("float amount=sat(bead.a);","fresh=0.;fringe=0.;streak=vec2(0.);float amount=0.;")
     .replace("c+=.021*(1.-inside)+.017*scratches;","c+=.004*scratches;");
  }
  // Shorter shutter and controlled veiling glare preserve distant detail.
  src=src.replace("eye.w*.00192","eye.w*.00094").replace("blur/7.,.754","blur/7.,.593")
   .replace("vec3(.061,.061,.063)*glow",night?"vec3(.006,.008,.012)*glow":"vec3(.021,.022,.023)*glow")
   .replace("c=c*.947+vec3(.016,.018,.018);",night?"c=c*.993+vec3(.001,.002,.003);":"c=c*.978+vec3(.006,.008,.009);");
 }
 if(program==="Lens"){
  src=src.replace("texel*.775","texel*.586").replace("c=.427*raw","c=.618*raw").replace(")*.14325",")*.0955")
   .replace("c+=.091*max(halo-.418,0.)+.083*max(wide-.321,0.);",
    "c+=.082*max(halo-.657,0.)+.073*max(wide-.631,0.);").replace("-.5)*.013","-.5)*.009");
 }
 return src;
}

// Edge-aware spatial AA and short shutter streaks in chase mode. The frame
// alpha is coverage of scenery, so motion does not drag the car across pixels.
// Screen-space contact shading uses a symmetric depth test, rejecting planar
// slopes and large discontinuities at skyline and treetop silhouettes.
const chaseLens=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D frameTex;
uniform highp sampler2D sceneDepth;
uniform vec4 info,eye,drive;
uniform int cinematic;
uniform vec4 photoOptics; // exposure gain, night flag, camera-space focal distance, max blur px
out vec4 pixel;
// Small camera exposure correction in display space, followed by a hue-preserving
// highlight shoulder. The actual geometry/material lighting is upstream.
vec3 photoGrade(vec3 rgb,float gain){
 vec3 c=max(rgb,vec3(0.))*gain;
 float peak=max(c.r,max(c.g,c.b));
 if(peak>.94){
  float shoulder=.94+.06*(1.-exp(-(peak-.94)/.06));
  c*=shoulder/max(peak,.001);
 }
 return c;
}

float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float metres(vec2 p){float near=cinematic==2?.035:.086;return near/(1.-texture(sceneDepth,p).r*(1.-near/4096.));}
float lum(vec3 rgb){return dot(rgb,vec3(.256,.657,.087));}
float contact(vec2 offset,float z){
 float a=z-metres(uv+offset),b=z-metres(uv-offset);
 float v=min(.07*z,.38);
 float bias=abs(a-b)*.19+.006;
 float horizon=clamp((a+b-bias)/(v+.00001),.0,1.);
 return horizon*(1.-smoothstep(v,3.*v,max(abs(a),abs(b))));
}
void main(){
 vec2 texel=1./vec2(textureSize(frameTex,0));
 vec4 frame=texture(frameTex,uv);
 vec3 c=frame.rgb;
 vec3 nw=texture(frameTex,uv-.71*texel).rgb;
 vec3 se=texture(frameTex,uv+.71*texel).rgb;
 vec3 sw=texture(frameTex,uv+vec2(-.71,.71)*texel).rgb;
 vec3 ne=texture(frameTex,uv+vec2(.71,-.71)*texel).rgb;
 float a=lum(nw),b=lum(ne),d=lum(sw),e=lum(se),l=lum(c);
 float hi=max(l,max(max(a,b),max(d,e))),lo=min(l,min(min(a,b),min(d,e)));
 float edge=smoothstep(.031,.163,hi-lo);
 vec2 dir=vec2(d+e-a-b,a+d-b-e);
 dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.037+.035*(a+b+d+e)),vec2(-3.),vec2(3.))*texel;
 vec3 blend=.5*(texture(frameTex,uv-dir*.235).rgb+texture(frameTex,uv+dir*.235).rgb);
 c=mix(.72*c+.07*(nw+sw+ne+se),.674*blend+.0815*(nw+sw+ne+se),edge);
 float z=metres(uv);
 if(cinematic==1 && frame.a>.94 && photoOptics.z>1.0){
  // A shallow optical focus effect only in broadcast replays. Keep the
  // recorded car and its nearby plane sharp. Depth/coverage rejection
  // prevents the car's silhouette bleeding into the blurred background.
  float coc=smoothstep(.16,.95,abs(z-photoOptics.z)/max(z,1.));
  if(coc>.02){
   float radius=photoOptics.w*coc;
   vec3 accum=c;float sum=1.;
   for(int j=0;j<4;j++){
    vec2 axis=j==0?vec2(1.,.35):j==1?vec2(-.35,1.):j==2?vec2(-1.,-.35):vec2(.35,-1.);
    vec2 q=uv+texel*axis*radius;float nz=metres(q);
    vec4 other=texture(frameTex,q);
    float w=step(.94,other.a)*(1.-smoothstep(.06,.17,abs(nz-z)/max(z,1.)));
    accum+=other.rgb*w;sum+=w;
   }
   c=mix(c,accum/sum,coc*.88);
  }
 }
 if(z<31.){
  float span=clamp(72./z,1.5,16.);
  vec2 off=texel*span;
  float ao=contact(off*vec2(.36,.0),z)+contact(off*vec2(.0,.36),z)+
           contact(off*vec2(.738,.646),z)+contact(off*vec2(-.646,.738),z);
  c*=1.-.076*ao;
 }
 vec2 away=uv-vec2(.5,.57);
 float periphery=cinematic==2?smoothstep(.22,.48,abs(away.x)):1.;
 float shutter=clamp(abs(eye.w)*.0031/max(z,2.8),0.,.027);
 if(cinematic==2)shutter=min(.018,shutter*.72)*periphery;
 vec2 delta=away*shutter;
 if(cinematic!=1&&abs(eye.w)>9.&&shutter>.003&&frame.a>.83){
   vec4 a1=texture(frameTex,uv-delta*.53),b1=texture(frameTex,uv-delta*.242);
   vec4 a2=texture(frameTex,uv+delta*.45),b2=texture(frameTex,uv+delta*.246);
   vec3 v=(a1.rgb+b1.rgb+a2.rgb+b2.rgb)*.25;
   c=mix(c,v,.44*min(min(a1.a,b1.a),min(a2.a,b2.a))*smoothstep(.002,.012,length(delta))*smoothstep(9.,29.,abs(eye.w))*periphery);
 }
 vec3 glow=textureLod(frameTex,uv,3.65).rgb;
 vec3 wide=textureLod(frameTex,uv,5.14).rgb;
 c+=(photoOptics.y>.5?.10:.054)*max(glow-.715,0.)+.042*max(wide-.738,0.);
 vec2 r=uv-.5;
 c*=1.026-.257*dot(r,r);
 c=mix(c,vec3(lum(c)),.012);
 c=photoGrade(c,photoOptics.x);
 c+=(hash(gl_FragCoord.xy+fract(info.x)*187.)-.5)*.01;
 pixel=vec4(c,1.);
}`;

// +Y forward, +Z up. Render poses never feed values back into the tyre model.
const works={
  "file": "subaru22b-v52-94a04b6fb4185972.bin.gz",
  "vertices": 65520,
  "triangles": 74546,
  "bytes": 1214294,
  "sha256": "94a04b6fb418597276723c8ba0081d6c9112d63fbef11eba6930b2c464e28e89",
  "paint": "subaru22b-v52-paint-3ed993d370b199e3.webp",
  "paintSha": "3ed993d370b199e30a48e4a44df81efdb0dc1a289cf46cd94196230cc601d2c1",
  "track": 0.785,
  "half": 1.275,
  "radius": 0.339
};
const fleet={works,...{"i20": {"file": "i20-2db412106d90.bin.gz", "vertices": 36672, "triangles": 37647, "sha256": "2db412106d90cea80da7174664e644fd3a36da9ba035cc4e252934531e109a69", "paint": "i20-paint.webp", "track": 0.758, "half": 1.2525, "radius": 0.327}, "a3": {"file": "a3-158bed89f3da.bin.gz", "vertices": 173225, "triangles": 225142, "sha256": "158bed89f3da9e6de87a155ad91ec376d8b96a1e7c10dcce81c1a55cf1268754", "paint": "a3-paint.webp", "track": 0.848, "half": 1.3245, "radius": 0.321}, "gr": {"file": "gr-9d1c7f9d772a.bin.gz", "vertices": 124543, "triangles": 146734, "sha256": "9d1c7f9d772a9137ce49edcdeb8e36fe3fd4358a6a1fa2503af71d2e3bfb1326", "paint": "gr-paint.webp", "track": 0.795, "half": 1.2725, "radius": 0.343}}};
// WORKS_A3_GEAR_PACE_V35: shared Audi forward power only.
const streetFleet={"bmw":{"id":"bmw","file":"world-traffic/bmw-23788dfa9743.bin.gz","sha256":"23788dfa97430135ab18818d51da697ad366e26a16fb3d75df1617b44464062e","vertices":276814,"triangles":334322,"track":0.7228347826086956,"half":1.4314565217391304,"radius":0.3005043478260869,"length":4.67,"width":1.88,"height":1.39,"sourceSha256":"39f73ddb23b720c0391cd61b3542a64083c2f27f784c5377ee32b8ffab184859","npc":{"file":"world-traffic/bmw-npc-189c17f11821.bin.gz","sha256":"189c17f11821157454140ce575596a88c0371200f3d562af72d483d681609d4e","vertices":12971,"triangles":26229}},"ferrari":{"id":"ferrari","file":"world-traffic/ferrari-7126d79e83cb.bin.gz","sha256":"7126d79e83cbce755914463b349f29f4f89c65ad4e3ea174e35965f880196a3f","vertices":147280,"triangles":181740,"track":0.934390364965353,"half":1.3035061976266098,"radius":0.36194443934098103,"length":4.7,"width":2.379,"height":1.229,"sourceSha256":"e00a9c93db2ccd116b433ad0057ad596ecabb92ee99ee9f5139534bc727b8384","npc":{"file":"world-traffic/ferrari-npc-5def7de8e960.bin.gz","sha256":"5def7de8e9604629008747dad88893fac4b4f47d73db746b83b190e2ebb90ebd","vertices":11897,"triangles":20029}}};if(RallyWorld.enabled())Object.assign(fleet,streetFleet);
const audiSprintPower=1.024;
const profiles={
 works:[audiSprintPower,1,1,1],i20:[.956,1.055,1,.94],gr:[1.075,1.02,1.032,.98],a3:[audiSprintPower,.945,1.012,1.095],bmw:[1.10,.97,1.07,1.10],ferrari:[1.26,1.02,1.09,1.02]
};
let choice="works";
try{choice=new URLSearchParams(location.search).get("car")||localStorage.getItem("firPass.car")||choice}catch{}
if(!Object.hasOwn(fleet,choice))choice="works";
const [power,steering,adhesion,inertia]=profiles[choice];
const sedan={...fleet[choice],id:choice,power,steering,adhesion,inertia};
function unpackSedan(bytes){
 const view=new DataView(bytes);
 if(bytes.byteLength<24||String.fromCharCode(...new Uint8Array(bytes,0,8))!=="FIRCAR01")throw Error("Unknown works car format");
 const n=view.getUint32(8,true),count=view.getUint32(12,true),solid=view.getUint32(16,true),stride=view.getUint32(20,true);
 if(n!==sedan.vertices||stride!==(sedan.paint?32:24)||count!==3*sedan.triangles||solid%3||solid>=count||24+n*stride+4*count!==bytes.byteLength)
  throw Error("Incomplete works car");
 const index=new Uint32Array(bytes,24+n*stride,count);
 for(let i=0;i<count;i++)if(index[i]>=n)throw Error("Invalid works car indices");
 return {vertices:new Uint8Array(bytes,24,n*stride),index,solid,stride};
}
// Independent visual camera preferences; no right-stick values enter physics.
const chaseDefaults=Object.freeze({yaw:0,pitch:0,distance:1,offset:0});
function normalizeChase(input={}){
 const bound=(x,lo,hi,def)=>Number.isFinite(x)?Math.max(lo,Math.min(hi,x)):def;
 return {yaw:bound(input?.yaw,-.48,.48,0),pitch:bound(input?.pitch,-.13,.22,0),
  distance:bound(input?.distance,.78,1.48,1),offset:bound(input?.offset,-.8,.8,0)};
}
function adjustChase(value,x,y,dt,mode){
 const a=normalizeChase(value),dead=v=>Math.sign(v)*Math.max(0,(Math.abs(v)-.16)/.84);
 x=dead(Number.isFinite(x)?Math.max(-1,Math.min(1,x)):0);
 y=dead(Number.isFinite(y)?Math.max(-1,Math.min(1,y)):0);
 dt=Math.max(0,Math.min(.115,Number.isFinite(dt)?dt:0));
 if(mode==="position"){a.offset+=x*.8*dt;a.distance+=y*.54*dt}
 else {a.yaw+=x*.60*dt;a.pitch-=y*.31*dt}
 return normalizeChase(a);
}
function chaseFrame(frame,car,aspect,profile=roadFeelProfile(car,Math.hypot(car.vel,car.side))){
 const [cx,cy,cz,h,bank,width]=ie(car.c,car.d),speed=Math.hypot(car.vel,car.side),yaw=car.yaw;
 const air=car.air||0,kick=(car.landingShake||0)*Math.sin(47*car.t),stage=car.c.stage;
 const px=cx+Math.cos(h)*car.lat,py=cy-Math.sin(h)*car.lat;
 const terrain=cz+bank*car.lat+car.heave,base=terrain+air;
 const angle=h+yaw,clamp=(v,l,u)=>Math.min(u,Math.max(l,v));
 const ahead=ie(car.c,car.d+1.27),behind=ie(car.c,car.d-1.27);
 const grade=Math.atan((ahead[2]-behind[2])/2.54);
 const pitch=grade+car.grade+car.pitch*.92+(car.airTrim||0);
 const roll=-bank-car.crossfall+car.roll*1.22+car.rough*.73;
 const spring=car.rough-(car.bump||0)*.73+kick*.013;
 const model=it(px,py,base+spring).multiply(Re(Mn,-angle)).multiply(Re(wi,pitch)).multiply(Re(Ss,roll));
 // A front knuckle and a spinning hub for each wheel. Ackermann correction
 // makes the inner tyre steer more than the outer tyre. On a crest allow
 // droop, then compress on first contact without pulling the body downward.
 const steer=car.roadWheelAngle??(car.steer*(.465/1.43)/(1+.0047*speed*speed));
 const tyre=[],pivots=[];
 for(const row of [-1,1])for(const s of [-1,1]){
  const x=s*(sedan.track??.785),y=row*(sedan.half??1.275),r=sedan.radius??.339;
  const turn=row>0?Math.atan2(2.55*Math.sin(steer),2.55*Math.cos(steer)-x*Math.sin(steer)):0;
  const longitudinal=y*Math.cos(yaw)-x*Math.sin(yaw),across=x*Math.cos(yaw)+y*Math.sin(yaw);
  const ground=yn(car,longitudinal,across);
  const world=new C(x,y,r).applyMatrix4(model);
  const dz=car.airborne?-Math.min(.097,.046+air*.21):clamp(ground+r-world.z,-.116,.14);
  const pivot=it(x,y,r+dz).multiply(Re(Ss,-car.roll)).multiply(Re(Mn,-turn));
  tyre.push(pivot.multiply(Re(wi,row>0?car.frontSpin:car.rearSpin)).multiply(it(-x,-y,-r)).elements);
  pivots.push([world.x,world.y,world.z+dz-r]);
 }
 // Track the velocity along the road. A slip angle is the difference between
 // where the nose points and where the tyres are taking us. Keep both road
 // edges in view through hairpins, and look into the next corner.
 const drift=Math.atan2(car.side,Math.max(3,car.vel));
 const lead=ie(car.c,car.d+Math.min(12,5+.21*speed));
 const curve=clamp(lead[3]-h,-.45,.45);
 const roadYaw=clamp(yaw*.44+drift*.46-.025*car.slip,-.20,.20);
 // Raised, wider chase boom at unchanged lens FOV. Ease out in a large drift so
 // the driver can see the front and rear of the car and both road edges.
 const wide=6.91+Math.min(speed,42)*.009+Math.max(0,1.39-aspect)*1.2;
 const driftRoom=clamp((Math.abs(yaw)+Math.abs(drift)-.18)*.20,0,.24);
 const arm=wide*(.86+driftRoom),back=ie(car.c,car.d-arm);
 const follow=clamp(.89*car.lat-arm*Math.sin(roadYaw),-Math.max(1.8,back[5]-.52),Math.max(1.8,back[5]-.52));
 const nearGround=back[2]+follow*back[4],targetZ=terrain+air*.69;
 const bounce=.011*kick+.066*car.crash*Math.sin(53*car.t)+.002*profile.visual*Math.sin(car.d*2)+.41*profile.lift;
 const camZ=Math.max(nearGround+2.58,.64*nearGround+.36*(terrain-arm*Math.sin(grade))+2.86+.34*air)+bounce;
 const eye=new C(back[0]+follow*Math.cos(back[3]),back[1]-follow*Math.sin(back[3]),camZ);
 const aim=h+clamp(curve*.782+yaw*.458+drift*.36,-.452,.452);
 const target=new C(px+Math.sin(aim)*2.65,py+Math.cos(aim)*2.65,targetZ+.48+Math.sin(grade)*2.65);
 // Orbit around the chassis and move along the actual boom, never change FOV.
 const tune=normalizeChase(car.chaseSettings);
 if(tune.yaw||tune.pitch||tune.distance!==1||tune.offset){
  const vx=eye.x-px,vy=eye.y-py,vz=eye.z-(base+.76);
  const planar=Math.max(.01,Math.hypot(vx,vy)),radius=Math.hypot(planar,vz)*tune.distance;
  const angle=Math.atan2(vy,vx)+tune.yaw,elev=clamp(Math.atan2(vz,planar)+tune.pitch,.10,.65);
  const sideX=Math.cos(h),sideY=-Math.sin(h),reach=radius*Math.cos(elev);
  eye.set(px+Math.cos(angle)*reach+sideX*tune.offset,
          py+Math.sin(angle)*reach+sideY*tune.offset,base+.76+radius*Math.sin(elev));
  // Keep the camera within the travelled corridor instead of behind trees
  // or rock walls. Sample route height at the eye, not the chassis floor.
  const station=car.d+(eye.x-px)*Math.sin(h)+(eye.y-py)*Math.cos(h);
  const at=ie(car.c,station),nx=Math.cos(at[3]),ny=-Math.sin(at[3]);
  const cross=(eye.x-at[0])*nx+(eye.y-at[1])*ny;
  const safe=clamp(cross,-Math.max(1.25,at[5]-.24),Math.max(1.25,at[5]-.24));
  eye.x+=(safe-cross)*nx;eye.y+=(safe-cross)*ny;
  eye.z=Math.max(eye.z,at[2]+safe*at[4]+1.48);
  target.x+=sideX*tune.offset*.68;target.y+=sideY*tune.offset*.68;
 }
 const near=.086,fov=.412+Math.min(1,speed/49)*.038;
 const q=near*fov*clamp(1.45/aspect,1,2.28);
 const projection=new O().makePerspective(-q*aspect,q*aspect,q,-q,near,4096);
 const getView=()=>new O().lookAt(eye,target,new C(0,0,1)).setPosition(eye).multiply(Re(Mn,-.135*car.roll-.084*bank));
 let view=getView(),vp=projection.clone().multiply(view.clone().invert());
 // The common box encloses all four models' bodies, rotating wheels and
 // suspension travel. On a crest or sharp cross-slope, bias the aim just
 // enough to keep the rear bumper and tyres inside the actual frustum.
 const corners=[];
 for(const x of [-1.17,1.17])for(const y of [-2.45,2.45])for(const z of [-.15,1.75])corners.push(new C(x,y,z).applyMatrix4(model));
 for(let k=0;k<3;k++){
  let lowX=Infinity,highX=-Infinity,lowY=Infinity,highY=-Infinity;
  for(const p of corners){const n=p.clone().applyMatrix4(vp);lowX=Math.min(lowX,n.x);highX=Math.max(highX,n.x);lowY=Math.min(lowY,n.y);highY=Math.max(highY,n.y)}
  const size=Math.max((highX-lowX)/1.82,(highY-lowY)/1.82);
  const sx=Math.max(highX-.91,0)+Math.min(lowX+.91,0);
  const sy=Math.max(highY-.91,0)+Math.min(lowY+.91,0);
  if(size<=1 && Math.abs(sx)+Math.abs(sy)<.001)break;
  const depth=eye.distanceTo(target),v=view.elements;
  if(size>1){
   // Rare framing fallback: extend the camera away from the body rather
   // than zooming the lens. Retain the minimum elevation above the road.
   const away=eye.clone().sub(new C(px,py,base+.80)).normalize();
   eye.addScaledVector(away,Math.min(2.1,(size-1)*depth*.86));
  }
  target.addScaledVector(new C(v[0],v[1],v[2]),sx*depth*q/near*aspect*.74);
  target.addScaledVector(new C(v[4],v[5],v[6]),sy*depth*q/near*.74);
  view=getView();vp=projection.clone().multiply(view.clone().invert());
 }
 frame.chase=true;
 frame.fp=false;
 frame.eye=[...eye.toArray(),speed];
 frame.world=vp.elements;
 frame.view=vp.elements;
 frame.inv=vp.clone().invert().elements;
 frame.vehicle={model:model.elements,tyre,pivots,speed,steer,angle,heading:h,air,slip:car.slip,worldMaterial:car.c.world?stage.worldMaterial:null,
    rearLock:car.rearLock,brake:Math.max(car.brake||0,car.rearLock),side:car.side,
    off:car.off,velocity:car.vel,grounded:!car.airborne,ground:terrain,rough:surface(stage,car.d).rough,
    ford:car.c.world?!!car.c.sample?.water:stage?.typ==="wal"&&car.d>=831&&car.d<=847,spin:car.rearSpin,
    sprayDepth:stage?.typ==="wal"&&car.d>=831&&car.d<=847?.035+.16*Math.sin(Math.PI*(car.d-831)/16):undefined,
    sprayGround:car.c.heightAt,
    burnSpeed:car.burnSpeed,rearWheelSpeed:car.burnSpeed||car.skid?.wheel||car.vel*(1-car.rearLock),frontWheelSpeed:car.skid?.frontWheel??car.vel,
    throttle:car.gas||0,grip:surface(stage,car.d).grip,soilState:rallyDirtRead(car)};
}
// Replay-only cameras. Every pose is a function of the recorded stage clock;
// scrubbing/reversing the replay reproduces the same lens and camera position.
// Static roadside lenses are planned from real taped positions, rather than
// teleporting a tripod after the car. All shots look at the same chase mesh.
const cinematicSequence=[
 ["follow",4.8],["telephoto",3.4],["orbit",4.6],["low-pass",3.2],["aerial",5.8],
 ["side-track",4.2],["head-on",3.6]
];
const cinematicCycle=cinematicSequence.reduce((s,r)=>s+r[1],0),cinematicCache=new WeakMap(),cineSceneAssets=new WeakMap(),cineCoverCache=new WeakMap();
const cineClamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// Cinematic views remain oblique even in the last-resort raised rig.
// Fifty-five degrees below horizontal is the hard limit, not a nadir view.
const cineMaxSlope=Math.tan(55*Math.PI/180);
function cineOblique(eye,target,heading){
 const dx=eye.x-target.x,dy=eye.y-target.y,d=Math.hypot(dx,dy),
  need=Math.max(0,(eye.z-target.z)/cineMaxSlope);
 if(d>=need)return eye;
 // Normally just extend the current camera rail outward. At a coincident
 // switchback (zero radius), use the road's stable rear-facing orientation.
 if(d<.001){eye.x=target.x-Math.sin(heading)*need;eye.y=target.y-Math.cos(heading)*need;}
 else{eye.x=target.x+dx*need/d;eye.y=target.y+dy*need/d;}
 return eye;
}
function cineRoad(course,d,lat=0){
 const [x,y,z,h,b,w]=ie(course,d),px=x+Math.cos(h)*lat,py=y-Math.sin(h)*lat;
 return new C(px,py,course.heightAt?.(px,py)??z+b*lat);
}
function cineRecordedPoint(course,s){
 const [x,y,z,h,b]=ie(course,s.d),lat=s.lat||0;
 return new C(x+Math.cos(h)*lat,y-Math.sin(h)*lat,z+b*lat+.80+(s.heave||0)+(s.air||0));
}
// The loaded road mesh and indexed solid scenery are the collision source.
// Test conservative bounding boxes for wall faces and expanded trunk/canopy
// proxies. Sample ground along the view ray, including its immediate start.
// The camera never needs to be placed behind an unsafe barrier.
function cineObstacles(course,x,y){
 return course.roadside?.cells.get(Math.floor(x/10)*1048576+Math.floor(y/10))||[];
}
// Build conservative foliage volumes from the exact loaded grove instances
// and their existing card dimensions. Kept separate from driving collisions,
// and constructed lazily on first replay, never during a timed run.
function cineFoliage(course,x,y){
 let cells=cineCoverCache.get(course);
 if(!cells){
  const a=cineSceneAssets.get(course);if(!a)return [];
  cells=new Map();cineCoverCache.set(course,cells);
  const g=new Float32Array(a["grove.raw"]),groups=a["grove.json"],cards=a["forest.json"]||[],plants=a["plants.json"]||[];
  let j=0;
  for(let group=0;group<Math.min(15,groups.length);group++){
   const card=cards[group],mesh=plants[group];if(!card||!mesh){j+=groups[group]*12;continue}
   for(let count=0;count<groups[group];count++,j+=12){
    const x=g[j],y=g[j+1],z=g[j+2],scale=Math.hypot(g[j+4],g[j+5]),sy=g[j+6];
    const radius=Math.max(card[0],mesh[4])*scale*(group<10?.83:.85)+.14;
    const hi=z+Math.max(mesh[3],card[2]+.5*card[1])*sy;
    const lo=z+Math.max(group<10?.13*(hi-z)/sy:-.08,card[2]-.49*card[1])*sy;
    const item={x,y,radius,lo,hi};
    for(let i=Math.floor((x-radius)/10);i<=Math.floor((x+radius)/10);i++)
     for(let k=Math.floor((y-radius)/10);k<=Math.floor((y+radius)/10);k++){
      const key=i*1048576+k;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(item);
     }
   }
  }
 }
 return cells.get(Math.floor(x/10)*1048576+Math.floor(y/10))||[];
}
function cineCover(course,x,y,extra=.18,zRay=Infinity){
 let z=course.heightAt?.(x,y)??-Infinity;
 for(const ob of cineObstacles(course,x,y)){
  const b=ob.b;
  const r=ob.kind==="trunk"?Math.max(.0,ob.r*.46):0;
  if(x>=b[0]-extra-r&&x<=b[1]+extra+r&&y>=b[2]-extra-r&&y<=b[3]+extra+r)
   z=Math.max(z,b[5]);
 }
 for(const o of cineFoliage(course,x,y)){
  // Conical/rounded crowns are widest around their centre. The lowest
  // fringe does not occupy a solid full-width cylinder across the roadway.
  const h=cineClamp((zRay-o.lo)/Math.max(.1,o.hi-o.lo),0,1),r=o.radius*(.48+.52*Math.sin(Math.PI*h));
  if((x-o.x)**2+(y-o.y)**2<(r+extra)**2&&zRay>=o.lo-.12&&zRay<o.hi+.12)z=Math.max(z,o.hi);
 }
 return z;
}
function cineClearance(course,eye,target){
 const dist=eye.distanceTo(target),steps=Math.min(56,Math.max(4,Math.ceil(dist/.9)));
 let needed=eye.z;
 for(let i=0;i<steps;i++){
  const f=i/steps,x=eye.x+(target.x-eye.x)*f,y=eye.y+(target.y-eye.y)*f;
  // Do not lift for a point immediately inside the car; the chassis itself
  // is not part of the roadside index. Reserve clear breathing room near eye.
  const roof=cineCover(course,x,y,.14,eye.z+(target.z-eye.z)*f)+.22;
  if(Number.isFinite(roof))needed=Math.max(needed,(roof-f*target.z)/(1-f));
 }
 return needed;
}
function cineShot(car){
 const time=Math.max(0,Number.isFinite(car.replayTime)?car.replayTime:car.t||0);
 const cycle=Math.floor(time/cinematicCycle);
 let rest=time-cycle*cinematicCycle,offset=cycle*cinematicCycle,index=0;
 while(index<cinematicSequence.length-1&&rest>=cinematicSequence[index][1]){
  rest-=cinematicSequence[index][1];offset+=cinematicSequence[index++][1];
 }
 const [kind,length]=cinematicSequence[index],id=(cycle*cinematicSequence.length+index)*3;
 const end=Math.max(offset+.001,Math.min(offset+length,car.replayDuration||car.replayTimeline?.duration||offset+length));
 const progress=cineClamp((time-offset)/(end-offset),0,1),side=(id%2===0?1:-1);
 return {kind,id,start:offset,end,progress,side};
}
function cineTripod(car,shot){
 const tape=car.replayTimeline;
 if(!tape||typeof tape.sample!=="function")return null;
 let cache=cinematicCache.get(tape);
 if(!cache){cache=new Map();cinematicCache.set(tape,cache)}
 if(cache.has(shot.id))return cache.get(shot.id);
 const c=car.c,low=shot.kind==="low-pass",head=shot.kind==="head-on";
 const samples=Array.from({length:13},(_,i)=>tape.sample(shot.start+(shot.end-shot.start)*i/12)).filter(s=>s&&Number.isFinite(s.d));
 if(samples.length<2){cache.set(shot.id,null);return null}
 let best=null;
 // Camera before/after the midpoint for three-quarter head-on or passing
 // composition. Try both shoulder positions and elevations; reject any
 // location that cannot see the entire shot. This is a real world-space
 // static tripod with pan and zoom, not a fixed relative car offset.
 const anchorOptions=low?[6,7,5,8].map(i=>samples[Math.min(i,samples.length-1)].d):
  [12,21,6,0].map(m=>samples[samples.length-1].d+m);
 for(const anchor of anchorOptions)for(const side of [shot.side,-shot.side]){
  const at=ie(c,anchor);
  const extra=low?[.45,1.3,2.3,-.28]:[.45,1.1,2.3,-.20];
  for(const out of extra)for(const height of (low?[.96,1.38,1.90]:head?[1.50,2.20,3.05]:[1.35,1.90,2.55])){
   const lat=side*(at[5]+out),eye=cineRoad(c,anchor,lat);
   eye.z+=height;
   if(cineCover(c,eye.x,eye.y,.25,eye.z)+.25>eye.z)continue;
   let score=0,clear=true,minDist=Infinity,maxDist=0;
   for(const s of samples){
    const target=cineRecordedPoint(c,s),dist=eye.distanceTo(target);
    if(dist<4.45||dist>(low?77:116)||(eye.z-target.z)>.95*Math.hypot(eye.x-target.x,eye.y-target.y)||cineClearance(c,eye,target)>eye.z+.02){clear=false;break}
    score+=dist;minDist=Math.min(minDist,dist);maxDist=Math.max(maxDist,dist);
   }
   if(clear&&maxDist/minDist<(low?7.2:4.8)){
    // Prefer the closest, lower, side-planned camera, and a genuine view of
    // the front for head-on coverage rather than teleporting around the car.
    const cost=score/samples.length+(low?7:5.8)*height+Math.abs(out)*.7+(side===shot.side?0:.9);
    if(!best||cost<best.cost)best={eye,side,cost,anchor,minDist,maxDist,samples,lenses:new Map()};
   }
  }
 }
 cache.set(shot.id,best);return best;
}
// A moving rig is also planned as an entire shot. Sample the recorded
// route at fixed times, choose one side/corridor and a bounded constant lift,
// then interpolate the dolly path continuously; do not switch viewpoints
// in the middle of an occluded turn.
function cineDollyPose(course,state,shot,sideSign,fraction,override,lift=0){
 const s=state.d,at=ie(course,s),width=at[5],speed=Math.hypot(state.vel||0,state.side||0),u=shot.progress,e=u*u*(3-2*u);
 let back,side,height,label=shot.kind;
 switch(override||shot.kind){
  // A short, road-centred gimbal is less likely to be obscured by trees
  // at blind bends than a long boom. Keep a three-quarter view instead of
  // defaulting immediately to a distant drone camera on every forest shot.
  case "center-track":
   label=shot.kind==="head-on"||shot.kind==="low-pass"||shot.kind==="telephoto"?"front-gimbal":"rear-gimbal";
   back=(label==="front-gimbal"?1:-1)*(6.2+2.1*Math.sin(Math.PI*u));
   side=sideSign*width*.30*Math.sin(Math.PI*u);height=2.7+.8*Math.sin(Math.PI*u);break;
  case "high-track":{
   // Elevated three-quarter drone: a genuine world-space boom from the
   // tracked car, rather than looking straight down from the road centre.
   // Heading-based separation avoids a hairpin doubling back underneath it.
   const target=cineRecordedPoint(course,state),height=22+3*Math.sin(Math.PI*u)+lift;
   const range=Math.max(30+5*Math.sin(Math.PI*u),height*1.12),
    angle=(shot.heading??at[3])+sideSign*(.19+.32*fraction*Math.sin(Math.PI*u));
   return {eye:target.clone().add(new C(-Math.sin(angle)*range,-Math.cos(angle)*range,height)),label:"high-track"};
  }
  case "aerial":
   back=-21-6*Math.sin(Math.PI*u);side=sideSign*width*.34*Math.cos(Math.PI*u);height=16+5*Math.sin(Math.PI*u);break;
  case "orbit":
   back=-9+13*e;side=sideSign*(width-.35)*(.57+.43*Math.sin(Math.PI*u));height=3.4+1.5*Math.sin(Math.PI*u);break;
  case "side-track":
   back=-3+6*e;side=sideSign*(width+.18);height=3.1+.8*Math.cos(Math.PI*u);break;
  case "low-pass":
   label="low-track";back=7-2.5*e;side=sideSign*width*.78;height=1.55+.25*Math.sin(Math.PI*u);break;
  case "head-on":
   label="head-track";back=10+3*Math.sin(Math.PI*u);side=sideSign*width*.44;height=2.4;break;
  case "telephoto":
   label="long-track";back=24-11*e;side=sideSign*width*.62;height=2.2;break;
  default:
   back=-13-Math.min(8,speed*.07)+4*e;side=sideSign*width*.42*Math.sin(Math.PI*u);height=5.3+2.2*Math.sin(Math.PI*u);break;
 }
 const station=s+back,road=ie(course,station);
 side=cineClamp(side*fraction,-road[5]-.16,road[5]+.16);
 const eye=cineRoad(course,station,side);eye.z+=height+lift;
 return {eye: cineOblique(eye,cineRecordedPoint(course,state),at[3]),label};
}
function cineDollyPlan(car,shot){
 const tape=car.replayTimeline;
 if(!tape||typeof tape.sample!=="function")return {side:shot.side,fraction:1,lift:0};
 let cache=cinematicCache.get(tape);
 if(!cache){cache=new Map();cinematicCache.set(tape,cache)}
 const key=-shot.id-1;if(cache.has(key))return cache.get(key);
 const course=car.c,samples=Array.from({length:25},(_,i)=>{
  const progress=i/24;return {progress,state:tape.sample(shot.start+(shot.end-shot.start)*progress)};
 }).filter(r=>r.state&&Number.isFinite(r.state.d));
 // Fix a compass bearing for the whole raised rail. Turning the long
 // boom through a tight switchback at the road's rate would whip the
 // drone sideways, whereas this rig translates with the taped car.
 const heading=ie(course,samples[Math.floor(samples.length/2)]?.state.d??car.d)[3],
  rail={...shot,heading};
 let best=null;
 for(const override of [null,"center-track","high-track"]){
  for(const side of [shot.side,-shot.side])for(const fraction of [1,.66,.30]){
   let lift=.3,maxDistance=0,valid=true;
   const limit=override==="high-track"?16:shot.kind==="aerial"?10:5.0;
   // Raising one gimbal rail can move a ray INTO a crown that was previously
   // above it. Recheck the entire final lift, never apply frame-local jumps.
   for(let pass=0;pass<3;pass++){
    let extra=0;
    for(const {progress,state} of samples){
     const target=cineRecordedPoint(course,state);
     const {eye}=cineDollyPose(course,state,{...rail,progress},side,fraction,override,lift);
     maxDistance=Math.max(maxDistance,eye.distanceTo(target));
     const req=cineClearance(course,eye,target);extra=Math.max(extra,req-eye.z);
     if(lift+extra>limit)break;
    }
    if(lift+extra>limit){valid=false;break}
    if(extra<.05)break;
    lift+=extra+.13;if(pass===2)valid=false;
   }
   if(!valid)continue;
   const cost=lift*1.8+(1-fraction)*2.2+(side===shot.side?0:.6)+(override==="high-track"?18:override?8:0)+maxDistance*.005;
   if(!best||cost<best.cost)best={side,fraction,lift,override,cost,heading};
  }
  if(best)break;
 }
 if(!best){
  // An off-road recovery may be surrounded by very tall scenery. Prefer a
  // consistent high oblique angle for the whole shot to a last-frame
  // altitude jump. Search a bounded raised rail, never a vertical shot.
  for(const bearing of [heading,heading+Math.PI*.5,heading-Math.PI*.5,heading+Math.PI]){
   for(const side of [shot.side,-shot.side]){
    const raised={...rail,heading:bearing},fraction=1;
    let lift=0;
    for(let i=0;i<3;i++){
     let extra=0;
     for(const {progress,state} of samples){
      const {eye}=cineDollyPose(course,state,{...raised,progress},side,fraction,"high-track",lift);
      extra=Math.max(extra,cineClearance(course,eye,cineRecordedPoint(course,state))-eye.z);
     }
     if(extra<.05)break;
     lift=Math.min(25,lift+extra+.25);
    }
    // An obstructed off-road car may be under the trees themselves.
    // Compare actual angular sightline coverage at several fixed compass
    // bearings, not just the required lift (often saturated at the cap).
    // The winning bearing is retained for the entire shot.
    let obscured=0;
    for(let j=0;j<samples.length;j+=3){
     const {progress,state}=samples[j],target=cineRecordedPoint(course,state);
     const {eye}=cineDollyPose(course,state,{...raised,progress},side,fraction,"high-track",lift);
     for(let i=0;i<18;i++){
      const f=i/18,x=eye.x+(target.x-eye.x)*f,y=eye.y+(target.y-eye.y)*f,z=eye.z+(target.z-eye.z)*f;
      if(cineCover(course,x,y,.14,z)+.22>z)obscured+=1+f;
     }
    }
    const cost=obscured*5+lift*.1+(bearing===heading?0:.25)+(side===shot.side?0:.10);
    if(!best||cost<best.cost)best={side,fraction,lift,override:"high-track",heading:bearing,cost};
   }
  }
 }
 cache.set(key,best);return best;
}
function cineTripodLens(tripod,course,aspect){
 if(tripod.lenses.has(aspect))return tripod.lenses.get(aspect);
 let q=.047;
 for(const s of tripod.samples){
  const center=cineRecordedPoint(course,s),heading=ie(course,s.d)[3]+(s.yaw||0);
  const view=new O().lookAt(tripod.eye,center,new C(0,0,1)).setPosition(tripod.eye).invert();
  for(const x of [-1.22,1.22])for(const y of [-2.48,2.48])for(const z of [-.97,1.04]){
   const a=Math.cos(heading),b=Math.sin(heading),p=new C(center.x+a*x+b*y,center.y-b*x+a*y,center.z+z).applyMatrix4(view);
   const depth=Math.max(.25,-p.z);
   q=Math.max(q,Math.abs(p.x)/(depth*aspect*.77),Math.abs(p.y)/(depth*.77));
  }
 }
 tripod.lenses.set(aspect,q);return q;
}
function cinematicFrame(frame,car,aspect){
 let shot=cineShot(car);const s=car.d,c=car.c,m=frame.vehicle.model,center=new C(0,0,.79).applyMatrix4(new O().fromArray(m));
 const at=ie(c,s),speed=frame.vehicle.speed;
 let eye,label=shot.kind,tripod=null;
 if(["telephoto","low-pass","head-on"].includes(shot.kind)){
  tripod=cineTripod(car,shot);
  // Tight switchbacks may not offer a clear three-second tripod shot. Cut
  // that slot into two shorter broadcast shots when a real safe clearing
  // exists for either half; otherwise keep one smooth moving fallback.
  if(!tripod&&car.replayTimeline&&shot.end-shot.start>2.5){
   const middle=(shot.start+shot.end)*.5,first={...shot,end:middle,id:shot.id+1},
    second={...shot,start:middle,id:shot.id+2};
   const a=cineTripod(car,first),b=cineTripod(car,second);
   if(a||b){
    const secondHalf=shot.progress>=.5;
    shot=secondHalf?second:first;shot.progress=cineClamp((car.replayTime-shot.start)/(shot.end-shot.start),0,1);
    tripod=secondHalf?b:a;
   }
  }
 }
 const u=shot.progress,eased=u*u*(3-2*u);
 if(tripod){
  eye=tripod.eye.clone();
 }else{
  const plan=cineDollyPlan(car,shot),pose=cineDollyPose(c,car,{...shot,heading:plan.heading},plan.side,plan.fraction,plan.override,plan.lift);
  eye=pose.eye;label=pose.label;
  // A planned replay has a constant clearance lift on a genuinely smooth
  // rail. Do not snap vertically when an individual ray crosses foliage.
  // A standalone QA/free camera without a tape uses the immediate guard.
  if(car.replayTimeline){
   eye.z=Math.max(eye.z,(c.heightAt?.(eye.x,eye.y)??-Infinity)+.42);
  }else eye.z+=cineClamp(cineClearance(c,eye,center)-eye.z,0,8);
 }
 // Target the car's actual rigid body centre, with a slight lead in wider
 // establishing shots. Telephoto zoom follows the recorded car distance.
 const aim=center.clone();
 if(label==="aerial"||label==="follow"){
  const ahead=ie(c,s+3),amount=label==="aerial"?.60:.38;
  aim.x+=(ahead[0]-at[0])*amount;aim.y+=(ahead[1]-at[1])*amount;
 }
 // Never enter the chassis even if a stationary car is reversed onto the
 // camera line or a recovery jumps to a new station.
 if(!tripod&&eye.distanceTo(center)<3.7){const away=eye.clone().sub(center);if(away.length()<.001)away.set(0,-1,1);eye.copy(center).addScaledVector(away.normalize(),4.3)}
 // A broadcast pan keeps the lens nearly fixed for genuine approach/pass/
 // departure scale changes. Leave a little lead room, then let the car drift
 // toward the opposite third of frame; it is not glued to the centre.
 const fixedLens=tripod?cineTripodLens(tripod,c,aspect):0;
 if(tripod){
  const dir=center.clone().sub(eye),right=new C(dir.y,-dir.x,0).normalize();
  const lead=(.23-.46*eased)*fixedLens*eye.distanceTo(center)*aspect;
  aim.addScaledVector(right,lead);
 }
 // Protect the *final* lens axis, after slope clearance, physical heave
 // and lead-room framing. A fallback cannot silently become top-down.
 cineOblique(eye,aim,at[3]);
 const view=new O().lookAt(eye,aim,new C(0,0,1)).setPosition(eye),iv=view.clone().invert();
 const near=.086,desired=tripod?.86:(label==="aerial"||label==="high-track")?.35:label==="follow"?.49:label==="low-pass"||label==="low-track"?.63:.56;
 let q=0;
 // Full animated-body envelope, not a billboard. Set the real camera FOV
 // to requested shot scale while protecting roof, mirrors, bumper and wheels.
 for(const x of [-1.22,1.22])for(const y of [-2.48,2.48])for(const z of [-.18,1.83]){
  const p=new C(x,y,z).applyMatrix4(new O().fromArray(m)).applyMatrix4(iv),depth=Math.max(.28,-p.z);
  q=Math.max(q,Math.abs(p.x)/(depth*aspect*desired),Math.abs(p.y)/(depth*desired));
 }
 q=Math.max(.047,q,fixedLens);
 const projection=new O().makePerspective(-near*q*aspect,near*q*aspect,near*q,-near*q,near,4096),vp=projection.multiply(iv);
 frame.eye=[...eye.toArray(),speed];
 frame.world=vp.elements;frame.view=vp.elements;frame.inv=vp.clone().invert().elements;
 frame.cinematic=true;frame.cinematicShot=label;frame.cinematicShotId=shot.id;frame.cinematicTripod=Boolean(tripod);
}

// A small second depth map follows the moving car. The static road shadow
// atlas can stay snapped to the world while all four rotating wheels, the
// wing and the rest of the mesh still cast correct shadows on each frame.
const carShadowGLSL=`
uniform highp sampler2DShadow carDepth;
uniform mat4 vCarSun;
uniform vec4 carOrigin;
uniform vec4 carHeading;
float carOcclusion(vec3 position,float bias){
 vec3 p=(vCarSun*vec4(position,1.)).xyz*.5+.5;
 if(max(abs(p.x-.5),abs(p.y-.5))>.495)return 1.;
 p.z-=bias;
 vec2 t=1.13/vec2(textureSize(carDepth,0));
 return .25*(texture(carDepth,p+vec3(t.x,t.y,0.))+texture(carDepth,p+vec3(t.x,-t.y,0.))
            +texture(carDepth,p+vec3(-t.x,t.y,0.))+texture(carDepth,p-vec3(t,0.)));
}
vec3 footprint(vec3 color,vec3 position,float lit){
 vec2 d=position.xy-carOrigin.xy;
 if(carOrigin.w<=.0||dot(d,d)>42.)return color;
 vec2 local=abs(vec2(dot(d,carHeading.xy),dot(d,carHeading.zw)));
 // The undertray blocks skylight even without direct sun. Soft outer
 // penumbra follows the whole actual car, while the narrow tyre contacts
 // anchor the moving wheel centres. Both lift away on a jump.
 vec2 bodyExtent=vec2(${glFloat((sedan.track??.785)+.16)},${glFloat((sedan.half??1.275)+.94)});
 vec2 hubs=vec2(${glFloat(sedan.track??.785)},${glFloat(sedan.half??1.275)});
 float hull=length(max(local-bodyExtent,vec2(0.)));
 float tyre=length((local-hubs)*vec2(1.24,.82));
 float outer=1.-smoothstep(.02,.83,hull);
 float under=1.-smoothstep(.02,.36,length(max(local-bodyExtent*.87,vec2(0.))));
 float contact=1.-smoothstep(.075,.42,tyre);
 float ground=1.-smoothstep(.015,.78,carOrigin.z);
 float light=carOcclusion(position,.0018);
 color*=1.-(1.-light)*lit*min(.64,keyLight.g*.82);
 color*=1.-ground*clamp(.24*outer+.39*under+.30*contact,0.,.80);
 if(local.y>1.68&&dot(d,carHeading.zw)<.0){
   float area=length((local-vec2(.621,2.36))*vec2(1.7,.92));
   color+=vec3(.126,.009,.003)*carOrigin.w*exp(-2.6*area*area);
 }
 return color;
}`;
function makeVehicle(gl,mesh,stage,small,bind,compile){
 const k=stage?.typ||"fir",axis=climates[k][0],res=small?256:512;
 const buffers=unpackSedan(mesh),vao=gl.createVertexArray();
 gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,buffers.vertices,gl.STATIC_DRAW);
 for(const [index,count,type,offset] of [[0,3,gl.FLOAT,0],[1,4,gl.SHORT,12],[2,4,gl.UNSIGNED_BYTE,20]]){
  gl.enableVertexAttribArray(index);
  gl.vertexAttribPointer(index,count,type,index!==0,buffers.stride,offset);
 }
 if(sedan.paint){
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3,2,gl.FLOAT,false,32,24);
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,buffers.index,gl.STATIC_DRAW);
 const car=compile("Works paint",vehicleVS,vehicleFS(k));
 const depthPass=compile("Works shadow",vehicleVS,`#version 300 es
 precision highp float;
 centroid in vec2 paintUV;
 flat in int part;
 uniform sampler2D livery;
 void main(){if(part==17&&texture(livery,paintUV).a<.48)discard;}`);
 const dust=makeTrail(gl,k,small,compile),marks=makeTracks(gl,k,compile);
 const target=gl.createFramebuffer(),depth=gl.createTexture();
 bind("carDepth");gl.bindTexture(gl.TEXTURE_2D,depth);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,res,res,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
 for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,target);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Car shadow target unavailable");
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const light=new C(...axis).normalize();
 const clip=new O().makeOrthographic(-3.48,3.48,3.48,-3.48,.1,14);
 let sun=null;
 function pose(prog,x,view){
  gl.useProgram(prog.p);gl.bindVertexArray(vao);
  const u=prog.u;
  // Multiply in double precision first. At kilometre offsets, doing both
  // translations in the vertex shader causes the lamp covers to z-fight.
  const localVP=new O().fromArray(view).multiply(new O().fromArray(x.vehicle.model));
  gl.uniformMatrix4fv(u.vp,false,localVP.elements);
  gl.uniformMatrix4fv(u.body,false,x.vehicle.model);
  for(let j=0;j<4;j++)gl.uniformMatrix4fv(u["wheel"+j],false,x.vehicle.tyre[j]);
 }
 function prepare(x){
  const center=new C(...x.vehicle.model.slice(12,15));center.z+=.62;
  const source=x.weather?new C(...x.weather.lightDir):light;const origin=center.clone().add(source.clone().multiplyScalar(7));
  const aim=new O().lookAt(origin,center,new C(0,0,1)).setPosition(origin);
  sun=clip.clone().multiply(aim.invert()).elements;
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,res,res);
  gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
  pose(depthPass,x,sun);
  gl.drawElements(gl.TRIANGLES,buffers.solid,gl.UNSIGNED_INT,0);
 }
 function cast(u,x){
  const v=x.vehicle;
  if(!v){if(u.carOrigin)gl.uniform4f(u.carOrigin,0,0,0,0);return}
  if(u.vCarSun)gl.uniformMatrix4fv(u.vCarSun,false,sun);
  if(u.carOrigin)gl.uniform4f(u.carOrigin,v.model[12],v.model[13],v.air,.02+v.brake);
  if(u.carHeading)gl.uniform4f(u.carHeading,v.model[0],v.model[1],v.model[4],v.model[5]);
 }
 function paint(x,sceneSun,reset){
  gl.enable(gl.DEPTH_TEST);
  pose(car,x,x.world);
  const u=car.u,v=x.vehicle;
  if(x.weather)RallyWorldWeather.uniforms(gl,u,x.weather);
  cast(u,x);
  gl.uniformMatrix4fv(u.vSun,false,sceneSun);
  gl.uniform4fv(u.eye,x.eye);gl.uniform4fv(u.info,x.info);
  gl.uniform4f(u.state,v.brake,x.gear<0?1:0,x.ambient,Math.min(1,Math.max(0,x.s*.002)));
  gl.uniform4fv(u.soilState,v.soilState||[0,0,0,0]);
  gl.drawElements(gl.TRIANGLES,buffers.solid,gl.UNSIGNED_INT,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  gl.drawElements(gl.TRIANGLES,buffers.index.length-buffers.solid,gl.UNSIGNED_INT,buffers.solid*4);
  marks(x,reset);
  dust(x,reset,sceneSun);
  gl.depthMask(true);gl.disable(gl.BLEND);
 }
 function reflection(current,previous,blend,size,blur,from,to){
   gl.useProgram(car.p);
   const u=car.u;
   gl.uniform1i(u.probe,current);gl.uniform1i(u.oldProbe,previous);
   gl.uniform4f(u.probeBlend,blend,size,0,blur);
   gl.uniform4f(u.previousOrigin,...from,1);
   gl.uniform4f(u.currentOrigin,...to,1);
 }
 return {prepare,cast,paint,reflection};
}

// The vertex stream comes directly from the evaluated Blender objects. Normals
// use the same rigid knuckle transform as positions. No screen-space car cards.
const vehicleVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 vertex;
layout(location=1) in vec4 normal;
centroid out float irradiance;
layout(location=3) in vec2 liveryUV;
centroid out vec2 paintUV;
layout(location=2) in vec4 paint;
uniform mat4 vp,body,wheel0,wheel1,wheel2,wheel3;
centroid out vec3 P,N,C,rest;
flat out int part;
void main(){
 int code=int(paint.a*255.+.5);
 int axle=code/32;
 part=code-axle*32;
 mat4 model=mat4(1.);
 if(axle==1)model*=wheel0;
 if(axle==2)model*=wheel1;
 if(axle==3)model*=wheel2;
 if(axle==4)model*=wheel3;
 vec4 local=model*vec4(vertex,1.);
 P=(body*local).xyz;
 N=mat3(body)*mat3(model)*normal.xyz;
 irradiance=normal.w;paintUV=liveryUV;
 C=paint.rgb;rest=vertex;
 gl_Position=vp*local;
}`;
function vehicleFS(k){
 const snow=k==="swe",night=k==="alp",wet=k==="fir"||k==="wal"||night,rain=k==="fir"||k==="wal";
 const splatter={fir:[.21,.197,.169],fin:[.49,.402,.299],por:[.516,.367,.207],sar:[.524,.362,.212],
  alp:[.37,.387,.372],ger:[.38,.362,.311],wal:[.252,.191,.138],swe:[.744,.795,.827]}[k];
 // Real rear light meshes in the imported liveries are material 18 lenses
 // beneath clear/smoked material-2 covers. Restrict the emissive mask to each
 // model's measured lamp clusters; no paint, decals, bumper reflectors or
 // windscreen can become a stop lamp.
 const id=sedan.id||"works";
 const brakeLayout=id==="i20"?`
  float outer=smoothstep(.48,.57,abs(rest.x))*smoothstep(1.49,1.57,-rest.y);
  vec2 uv=vec2(abs(rest.x),rest.z);
  float rUpper=length((uv-vec2(.687,.889))/vec2(.106,.073));
  float rLower=length((uv-vec2(.642,.751))/vec2(.114,.057));
  float upper=(1.-smoothstep(.75,1.05,rUpper))*(.20+.80*(1.-smoothstep(.10,.44,abs(rUpper-.50))));
  float lower=(1.-smoothstep(.79,1.08,rLower))*(.23+.77*(1.-smoothstep(.11,.44,abs(rLower-.48))));
  float high=(1.-smoothstep(.31,.35,abs(rest.x)))*smoothstep(1.285,1.302,rest.z)*smoothstep(1.43,1.48,-rest.y);
  emissive=part==18?redLens*max(outer*max(upper,lower),high):part==2?.92*outer*max(upper,lower):0.;
 `:id==="a3"?`
  float main=smoothstep(.285,.335,abs(rest.x))*smoothstep(1.58,1.74,-rest.y)
       *smoothstep(.715,.751,rest.z)*(1.-smoothstep(.852,.905,rest.z));
  // The lens surface tapers from the inner boot point to the outer
  // housing. Keep its dark smoked surround and illuminate two narrow
  // curved red light guides on the actual rear lamp cover. The small
  // LED pitch is filtered at a distance instead of flickering.
  float lx=abs(rest.x);
  float topZ=.846+.025*smoothstep(.32,.74,lx);
  float bottomZ=.817-.066*smoothstep(.38,.73,lx);
  float upper=(1.-smoothstep(.009,.022,abs(rest.z-topZ)))*smoothstep(.32,.36,lx);
  float lower=(1.-smoothstep(.007,.018,abs(rest.z-bottomZ)))*smoothstep(.36,.43,lx);
  float tip=(1.-smoothstep(.011,.032,abs(lx-.75)))*smoothstep(.762,.79,rest.z)*(1.-smoothstep(.854,.878,rest.z));
  float guide=max(upper,max(.76*lower,.75*tip));
  float dashes=mix(.80,1.,smoothstep(.18,.68,fract(lx*48.))*(1.-smoothstep(.010,.027,fwidth(lx))));
  float litMask=main*(.035+.91*guide*dashes);
  emissive=part==18?redLens*litMask:part==2?.98*litMask:0.;
 `:id==="gr"?`
  float outer=smoothstep(.48,.55,abs(rest.x))*smoothstep(1.30,1.40,-rest.y)
       *smoothstep(.85,.907,rest.z)*(1.-smoothstep(1.08,1.13,rest.z));
  float high=(1.-smoothstep(.11,.17,abs(rest.x)))*smoothstep(1.245,1.272,rest.z)*smoothstep(1.34,1.38,-rest.y);
  emissive=part==18?redLens*max(outer,high):0.;
 `:"";
 return `#version 300 es
precision highp float;
centroid in float irradiance;
centroid in vec2 paintUV;
uniform sampler2D livery;
uniform sampler2D probe,oldProbe;
uniform vec4 probeBlend,previousOrigin,currentOrigin;
centroid in vec3 P,N,C,rest;
flat in int part;
uniform vec4 eye,info,state,soilState;
uniform sampler2D grit;
out vec4 pixel;
${sceneryLight(k)}
${carShadowGLSL}
const float pi=3.14159265;
vec3 linearColour(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 displayColour(vec3 c){
 // Preserve luminance in saturated liveries and shoulder only the hot highlights.
 c=max(c,vec3(0.));
 #ifndef RALLY_HDR
 float high=max(c.r,max(c.g,c.b));
 c/=1.+.22*max(high-1.,0.);
 #endif
 return pow(c,vec3(1./2.2));
}
vec3 fresnel(vec3 f0,float v){return f0+(1.-f0)*pow(1.-clamp(v,0.,1.),5.);}
float ggx(float nH,float rough){
 float a=max(.032,rough*rough),a2=a*a;
 float d=nH*nH*(a2-1.)+1.;
 return a2/(pi*d*d);
}
float smith(float nV,float nL,float rough){
 float a=rough*rough,k=(a+1.)*(a+1.)*.125;
 return (nV/(nV*(1.-k)+k))*(nL/(nL*(1.-k)+k));
}
vec3 directBRDF(vec3 f0,float rough,float nV,float nL,float nH,float vH){
 return fresnel(f0,vH)*ggx(nH,rough)*smith(nV,nL,rough)/max(.06,4.*nV*nL);
}
// Project into an immutable cubemap atlas. A 6% gutter prevents face seams;
// parallax uses the encoded distance of the real nearby tree, road or wall.
vec2 garageProbeCoord(vec3 r,float level,float facePx){
 vec3 a=abs(r);float face,major;vec2 p;
 if(a.z>max(a.x,a.y)){major=a.z;if(r.z>0.){face=4.;p=vec2(r.x,-r.y);}else{face=5.;p=r.xy;}}
 else if(a.x>a.y){major=a.x;if(r.x>0.){face=1.;p=vec2(-r.y,r.z);}else{face=3.;p=vec2(r.y,r.z);}}
 else{major=a.y;if(r.y>0.){face=0.;p=vec2(r.x,r.z);}else{face=2.;p=vec2(r.x,r.z);}}
 float pad=(.5*exp2(ceil(level))+.5)/facePx;
 vec2 uv=clamp(.5+p*(.471698/max(.0001,major)),vec2(pad),vec2(1.-pad));
 return vec2((face+uv.x)/6.,uv.y);
}
vec3 garageSample(sampler2D tex,vec3 centre,vec3 dir,float level){
 vec3 off=P-centre;
 float a=textureLod(tex,garageProbeCoord(dir,level,probeBlend.y),level).a;
 float radius=clamp(6.*a/max(.012,1.-a),.7,400.);
 float d=dot(off,dir);
 float travel=max(.15,sqrt(max(.04,radius*radius-dot(off,off)+d*d))-d);
 return textureLod(tex,garageProbeCoord(off+dir*travel,level,probeBlend.y),level).rgb;
}
vec3 localIBL(vec3 dir,float rough,float pixelMip){
 if(probeBlend.y<1.)return tourLandscape(dir);
 float level=max(.45+rough*3.25+probeBlend.w,pixelMip);
 level=min(level,4.);
 vec3 a=garageSample(oldProbe,previousOrigin.xyz,dir,level);
 vec3 b=garageSample(probe,currentOrigin.xyz,dir,level);
 return mix(a,b,probeBlend.x);
}
// V40: local diffuse irradiance, not another reflection pass. Broad rays reuse
// the existing complete filtered stage probes. No readback, random rays or
// geometry rendered for lighting. Each face stays inside its atlas gutter.
vec3 bodyHemisphere(vec3 dir){
 if(probeBlend.y<1.)return linearColour(tourLandscape(dir));
 vec2 coord=garageProbeCoord(dir,4.,probeBlend.y);
 return linearColour(mix(textureLod(oldProbe,coord,4.).rgb,textureLod(probe,coord,4.).rgb,probeBlend.x));
}
float filteredLobe(float base,vec3 n){
 // Widen only unresolved normal footprints. Resolved curved panels keep a
 // concentrated moving sun glint while sub-pixel edges don't flicker.
 vec3 nx=dFdx(n),ny=dFdy(n);
 return sqrt(base*base+clamp(.20*(dot(nx,nx)+dot(ny,ny)),0.,.075));
}
void main(){
 vec3 V=normalize(eye.xyz-P),n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 float nV=max(.035,dot(n,V));
 vec3 R=reflect(-V,n),H=normalize(V+sunlight);
 // Match the filtered world-probe footprint to the pixel's reflection ray.
 // Keep resolved paint highlights, but avoid sparkling at a curved seam.
 float reflectedFootprint=max(length(dFdx(R)),length(dFdy(R)))*probeBlend.y*.30;
 float reflectionMip=max(0.,log2(max(1.,reflectedFootprint)));
 float nL=max(dot(n,sunlight),0.),nH=max(dot(n,H),0.),vH=max(dot(V,H),.02);
 float sunShadow=shelter(P,n),selfShadow=carOcclusion(P+n*.008,.0026);
 float shade=sunShadow*selfShadow;
 float sky=smoothstep(-.32,.32,R.z);
 vec4 sampledPaint=(part==17${id==="works"?"||part==9||part==19||part==20":""})?texture(livery,paintUV):vec4(C,1.);
 if(part==17&&sampledPaint.a<.48)discard;
 vec3 tint=sampledPaint.rgb;
 ${id==="works"?`float blueBody=(part==17&&paintUV.x>.00390625&&paintUV.x<.25390625&&paintUV.y>.00390625&&paintUV.y<.25390625)?smoothstep(.07,.18,tint.b-tint.r)*smoothstep(.035,.13,tint.b-tint.g):0.;
 tint=mix(tint,clamp(vec3(tint.r+0.142*tint.b,tint.g*0.420,tint.b*0.650),0.,1.),blueBody);
 `:"float blueBody=0.;"}
 ${id==="works"?`bool tailOptic=rest.y<-1.75&&abs(rest.x)>.34&&rest.z>.64&&rest.z<.94&&(part==9||part==19||part==2);
 vec2 chrom=rest.xz*vec2(83.,112.);
 vec2 footprint=max(fwidth(chrom),vec2(.0001));
 float resolved=1.-smoothstep(.42,1.15,max(footprint.x,footprint.y));
 vec2 cell=fract(chrom);
 float ribs=.5+.5*cos(chrom.x*6.2831853);
 float facets=1.-smoothstep(.19,.48,length((cell-.5)*vec2(.92,1.15)));
 float seam=smoothstep(.40,.49,max(abs(cell.x-.5),abs(cell.y-.5)));
 float prism=mix(.65,.33+.42*ribs+.44*facets-.19*seam,resolved);
 if(tailOptic&&part!=2)tint*=.61+.66*prism;
 if(part==9)tint=max(tint,vec3(.175,.008,.004));`:""}

 vec2 st=vec2(rest.x+rest.y*.884,rest.z+rest.y*.37);
 vec3 cloud=texture(grit,st*.97).rgb;
 vec3 fine=texture(grit,st*4.1+cloud.rb*.078).rgb;
 float spots=.48*cloud.g+.19*fine.b+.33*fine.g;
 // Each tyre throws a fan behind and above its own contact patch.
 // Project the two axle plumes onto the sills/arches and rear pressure wake;
 // only a trace of fine dust reaches upper panels. Rest coordinates make
 // the deposits follow the actual vehicle, not the screen or camera.
 float sideWall=smoothstep(.43,.77,abs(rest.x)),low=1.-smoothstep(.36,.98,rest.z);
 float fArc=exp(-pow((rest.y-(${(sedan.half??1.275).toFixed(4)}-.43))/.62,2.));
 float rArc=exp(-pow((rest.y+(${(sedan.half??1.275).toFixed(4)}+.20))/.66,2.));
 float sill=sideWall*exp(-pow((rest.z-.28)/.23,2.))*smoothstep(-.12,.50,${(sedan.half??1.275).toFixed(4)}-rest.y);
 float wake=smoothstep(.96,1.78,-rest.y)*(1.-smoothstep(.59,1.21,rest.z));
 float density=sideWall*low*(soilState.x*fArc*.58+soilState.y*rArc*.77)+sill*(.17*soilState.x+.18*soilState.y)
      +wake*soilState.z*.64;
 float driftTrace=sideWall*exp(-pow((rest.z-.52-.09*sin(rest.y*3.))/.23,2.))*(fArc*.09*soilState.x+rArc*.19*soilState.y);
 density+=driftTrace+.021*soilState.z*(1.-smoothstep(1.03,1.46,rest.z));
 // Wet grit stays at the contact region and streaks backward/up the tail;
 // deposited material remains in the original tyre-transport state.
 ${rain?`float runnel=smoothstep(.48,.77,texture(grit,vec2(rest.x*11.2+rest.y*.21,rest.z*1.15+rest.y*.29)).g);
 float rake=sideWall*low*(fArc+rArc*.82)*(.06+.12*spots);
 float tailStreak=wake*runnel*(.15+.16*soilState.z);
 density+=rake+tailStreak;`:""}
 float flecks=smoothstep(.51,.70,spots+density*.32);
 float mud=clamp(${rain?".063":".018"}*low+density*(.18+.82*flecks),0.,${snow?".53":wet?".44":".43"});
 ${k==="ger"?"mud*=.73;":""}
 ${id==="works"?"if(part==20)mud*=.38;":""}
 bool paint=part==17||part==0||part==12||part==13;
 bool metal=part==3||part==14;
 bool lens=(part>=8&&part<=11)||part==15||part==16${id==="works"?"||part==19":""};
 bool glass=part==2;
 bool rubber=part==4||part==5;
 if(part==6||part==7){mud=0.;tint*=.55;}
 if(rubber)mud=.65*mud+.14;
 if(metal||lens||glass)mud*=.35;
 ${rain?`
 // Fine heightfield normal in world-space. Project derivatives into the
 // local tangent plane, clamped to physically modest slopes. Mud thickness
 // ~0.15–0.7 mm; water beads <0.5 mm. Mip-fade unresolved detail.
 vec2 grainUV=st*vec2(34.,39.);
 vec2 beadCell=floor(grainUV),q=fract(grainUV)-.5;
 vec3 h=fract(vec3(beadCell.xyx)*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yxz+33.33);
 h=fract((h.xxy+h.yzz)*h.zyx);
 vec2 dq=q-(h.xy-.5)*.22;
 dq.y*=1.18;
 float beadResolved=1.-smoothstep(.43,1.05,max(length(dFdx(grainUV)),length(dFdy(grainUV))));
 float bead=pow(max(0.,1.-dot(dq,dq)/(.042+.081*h.z)),1.9)*smoothstep(.46,.70,h.x);
 float rainMask=(paint||glass)?(.34+.66*smoothstep(.55,1.25,rest.z))*(1.-.77*mud):0.;
 float stream=(paint||glass)?smoothstep(.65,.92,texture(grit,vec2(rest.x*17.5+rest.y*5.8,rest.z*1.65)).r)*smoothstep(.42,1.4,rest.z)*.1:0.;
 float height=beadResolved*(bead*rainMask*.00035+mud*(fine.g-.5)*.00115+stream*.00025);
 vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,n),r2=cross(n,dx);
 float det=dot(dx,r1);
 vec3 slope=sign(det)*(dFdx(height)*r1+dFdy(height)*r2)/max(abs(det),.0000001);
 n=normalize(n-slope*min(1.,.225/max(length(slope),.00001)));
 // Re-evaluate physically coherent direct and reflected rays after normal
 // perturbation. No changes to geometry or the shadow-casting surface.
 nV=max(.035,dot(n,V));R=reflect(-V,n);nL=max(dot(n,sunlight),0.);nH=max(dot(n,H),0.);
 reflectedFootprint=max(length(dFdx(R)),length(dFdy(R)))*probeBlend.y*.30;
 reflectionMip=max(0.,log2(max(1.,reflectedFootprint)));
 sky=smoothstep(-.32,.32,R.z);`:""}
 ${id==="works"?"if(part==20)mud*=.55;":""}
 // Texture-varying roughness preserves matte carbon, tyre and decal detail.
 float tone=max(tint.r,max(tint.g,tint.b));
 // Very dark regions in the GLB authoring atlas include uncoated carbon
 // and plastic appendages, not a second glossy coat of body paint.
 float chroma=tone-min(tint.r,min(tint.g,tint.b));
 // Saturated dark blue paint is not unpainted black carbon. Keep genuinely
 // neutral dark livery regions low-gloss.
 float gloss=part==17?max(smoothstep(.07,.32,tone),smoothstep(.045,.22,chroma)):1.;
 float paintGloss=mix(mix(.68,.33,gloss),0.320,blueBody*gloss);
 float rough=paint?paintGloss:metal?.29:lens?.21:glass?.16:rubber?.88:part==1?.62:.73;
 ${rain?`rough=paint?mix(rough,.35,mud*.7):glass?.20:rough;`:""}
 rough=clamp(rough+mud*.53+(fine.r-.5)*.055,.15,.98);
 float metalness=metal?.84:part==18?.16:0.;
 vec3 dirt=mix(${vec(splatter)},vec3(.76,.82,.87),soilState.w)*(.78+.42*fine.r);
 vec3 albedo=linearColour(mix(tint,dirt,mud));
 float localAO=clamp(.13+.99*irradiance,.17,1.);
 // Real vertex occlusion and wheel-arch height, not a screen-space vignette.
 float groundAO=mix(.61,1.,smoothstep(.025,.61,rest.z));
 float ao=localAO*groundAO;
 if(part==6||part==7)ao*=.52;
 // Keep diffuse/coat energies distinct: diffuse uses both sky and floor
 // bounce, whereas the glossy coat mirrors the REAL local scenery.
 vec3 env=linearColour(localIBL(R,filteredLobe(rough,n),reflectionMip));
 vec3 skyIrradiance=bodyHemisphere(normalize(vec3(.60*n.xy,.87+.06*n.z)));
 vec3 roadIrradiance=bodyHemisphere(normalize(vec3(.46*n.xy,-.82)));
 float skySide=smoothstep(-.79,.93,n.z);
 // A shaded fir canopy and a sky over white snow are not the same fill.
 // Mean the hemispheres in linear light; the belly can receive road bounce
 // but the enclosed arches and tyre footprint remain dark.
 vec3 sampled=mix(roadIrradiance,skyIrradiance,.16+.70*skySide);
 vec3 fill=ambientLight*(.17+.42*skySide)*(.75+.25*state.z)
    +sampled*(.34+.21*skySide);
 fill*=(.76+.24*sunShadow)*mix(1.,${rain?".88":"0.720"},blueBody);
 vec3 key=keyLight*nL*shade;
 vec3 f0=mix(vec3(.040),albedo,metalness);
 vec3 F=fresnel(f0,nV);
 // Dielectric body paint is not metal. Its buried color layer keeps the
 // diffuse pigment; the top clearcoat owns most grazing reflectance.
 if(paint)F=min(F,vec3(.25));
 vec3 diffuse=albedo*(1.-metalness)*(1.-F)*(fill+key*1.20)*ao;
 vec3 envSpec=env*F*(.60+.40*ao)*(1.-.64*rough)*(paint?.58:1.);
 vec3 spec=directBRDF(f0,filteredLobe(rough,n),nV,nL,nH,vH)*key*1.18;
 ${rain?`// Overcast sky has broad highlights rather than a pinhole light.
 spec=mix(spec,directBRDF(f0,filteredLobe(max(.28,rough),n),nV,nL,nH,vH)*key*.62,(paint||glass)?1.:0.);`:""}
 // Vehicle paint has a thin clear coat over the actual livery; a gentle
 // orange-peel modulation breaks perfect toy-like plastic highlights.
 float clear=paint?pow(1.-mud,2.35)*mix(.14,.79,gloss)*mix(1.,${rain?"1.00":"0.820"},blueBody):0.;
 float clearRough=filteredLobe(clamp(mix(${wet?".147":".183"},0.105,blueBody)+.48*mud+.24*(1.-gloss)+(fine.b-.5)*.030,.125,.68),n);
 vec3 Fcoat=min(fresnel(vec3(${rain?".046":".036"}),nV)*clear,vec3(.40));
 vec3 coated=vec3(0.);
 if(paint){
   // The base layer and smooth clearcoat need different filter footprints.
   // Use the same complete, parallax-corrected world probes at a finer mip
   // for the coat. Restore the compressed bright-sky range, without adding
   // a fixed color or a screen-space highlight to the livery.
   vec3 coatEnv=linearColour(localIBL(R,clearRough*mix(.64,0.600,blueBody),reflectionMip));
   if(blueBody>.01){
      vec3 broad=linearColour(localIBL(R,.58,max(1.,reflectionMip)));
      float sharpY=dot(coatEnv,vec3(.2126,.7152,.0722));
      float broadY=dot(broad,vec3(.2126,.7152,.0722));
      float detail=clamp((sharpY-broadY)/(broadY+.10),-.35,1.2);
      coatEnv*=max(.65,1.+0.240*detail*blueBody);
   }
   // HDR probes already contain real radiance. Never amplify a bright
   // gravel/sky probe into a second light source on the dielectric panel.
   // Bound broad reflection energy relative to the resolved pigment light;
   // leave direct specular sun glints as a separate, localized lobe.
   #ifdef RALLY_HDR
   float radiance=.91;
   #else
   float radiance=1.08;
   #endif
    ${rain?`// Subtle coherent broad overcast lobe sourced from local sky
   // irradiance (real probe), blended below the sharper local reflection.
   float upperRay=smoothstep(.10,.64,R.z);
   coatEnv=mix(coatEnv,max(coatEnv,skyIrradiance*.82),.33*upperRay*(1.-mud));`:""}
 coated=coatEnv*Fcoat*(.73+.27*ao)*radiance;
   float reflected=dot(coated,vec3(.2126,.7152,.0722));
   float budget=max(.080,dot(diffuse,vec3(.2126,.7152,.0722))*.98)*(.86+.64*pow(1.-nV,3.));
    ${rain?`float skyGrazing=smoothstep(.02,.36,R.z)*pow(1.-nV,1.5);
 budget+=.105*skyGrazing*(1.-mud);`:""}
 coated*=min(1.,budget*mix(1.,${rain?".96":"0.760"},blueBody)/max(.0001,reflected));
 }
 vec3 coatSun=directBRDF(vec3(.036),clearRough,nV,nL,nH,vH)*key*clear*.65*mix(1.,1.360,blueBody);
 ${!rain&&!night?`float peakSun=max(max(coatSun.r,coatSun.g),coatSun.b);
 coatSun/=1.+blueBody*max(0.,peakSun-.90)*.46;
 float peakBase=max(max(spec.r,spec.g),spec.b);
 spec/=1.+blueBody*max(0.,peakBase-1.05)*.28;`:""}
 ${rain?`coatSun=directBRDF(vec3(.036),max(.24,clearRough),nV,nL,nH,vH)*key*clear*.37;`:""}
 vec3 col=(diffuse+envSpec*(1.-.43*clear)+spec*(1.-.28*clear))*(1.-Fcoat)+coated+coatSun;
 if(part==14)col+=env*.08*(.4+.6*ao);
 float alpha=0.;
 if(glass){
   // Tinted transparency, grazing reflectance and front/rear scene detail,
   // with the original mesh/cage still visible through the pane.
   vec3 fg=fresnel(vec3(.041),nV);
   // The neutral laminated pane has a strong sky-facing reflection, but
   // a frontal view still transmits the actual cage/cabin. Sharper direct
   // sunlight travels with the real world sun rather than a painted streak.
   col=env*(.29+.86*fg)+vec3(.0033)+spec;
   ${rain?`vec3 dampWorld=linearColour(localIBL(R,.14,reflectionMip));
   col=mix(col,dampWorld*(.20+1.12*fg)+vec3(.0024)+spec,.58);
   col*=1.-.18*mud;`:""}
   alpha=.65+.23*pow(1.-nV,3.)+.065*sky;
   ${rain&&id==="works"?`float windshield=smoothstep(.12,.50,rest.y)*smoothstep(.95,1.12,rest.z)*(1.-smoothstep(.68,.81,abs(rest.x)));
   float transmit=windshield*(1.-pow(1.-nV,3.));
   // Actual cabin visible through a laminated front pane while retaining
   // genuine bright tree/sky reflections at its oblique edges.
   alpha*=1.-.33*transmit;
   col*=1.-.13*transmit;`:""}
   ${id==="works"?`// The stock STI's transparent lens shell must reveal its real lamp
   // reflector and emitter; keep the cabin windows laminated/tinted.
   float lampCover=smoothstep(1.47,1.73,abs(rest.y))*(1.-smoothstep(.99,1.06,rest.z));
   alpha=mix(alpha,.24,lampCover);
   if(tailOptic){col=col*(.50+.55*prism)+env*.075*prism;alpha=mix(alpha,.11+.12*prism,lampCover);}`:""}
 }
 // Analogue pedal pressure controls only real stop emitters. Keep the
 // existing red running lights, lens reflections, and unbraked livery.
 float stop=smoothstep(.015,.76,clamp(state.x,0.,1.));
 ${id==="gr"?"stop*=stop;":""}
 float redLens=smoothstep(.035,.19,C.r)*smoothstep(.02,.20,C.r-max(C.g,C.b));
 float emissive=0.;
 ${brakeLayout}
 if(emissive>.0){
   float lit=emissive*stop;
   // Bright scarlet emitting core with enough underlying lens reflections
   // to retain real material detail at partial pressure and the dark edges.
   col*=1.-${id==="gr"?".08":".34"}*lit;
   col+=${id==="gr"?"vec3(3.40,.068,.020)":"vec3(2.45,.029,.011)"}*lit*(.88+.12*clamp(C.r*2.,0.,1.));
   if(glass)alpha=max(alpha,.88*lit);
 }
 if(lens){
   float brake=part==9?1.:part==8?.31:0.;
   float activeLight=${night?".48":wet?".25":".05"};
   col+=vec3(.88,.027,.009)*brake*activeLight${id==="works"?"*(tailOptic?(.29+.82*prism):.82)":""};
   float stopCell=part==9?1.:part==8?.44*smoothstep(.49,.57,rest.z):0.;
   col+=vec3(2.85,.062,.019)*stopCell*stop${id==="works"?"*(tailOptic?(.14+.48*prism):.60)":""};
   if(part==10)col+=state.y*vec3(.80,.84,.90);
   if(part==16)col+=vec3(${night?"1.5":wet?".27":".016"});
   float fluting=smoothstep(.55,.93,sin(rest.x*470.))*(1.-smoothstep(.0015,.008,fwidth(rest.x)));
   col+=fluting*.052*env;
   ${id==="works"?"if(tailOptic&&part>1)col=col*(.75+.36*prism)+env*.09*prism*resolved;":""}
 }else if(part==13)col+=albedo*${night?".23":".045"};
 // No camera-facing blue or amber night rim. A rim must come from a real
 // reflecting sky/tree/road, an actual lamp, or the resolved stage key.
 pixel=vec4(displayColour(col),alpha);
}`;
}

// Recent tyre contact ribbons remain on the road in world coordinates, even
// when the car countersteers or reverses. Draw only while the surface is marked.
function makeTracks(gl,k,compile){
 const pipeline=compile("Tyre impressions",`#version 300 es
 precision highp float;
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 stamp;
 uniform mat4 vp;
 out vec3 mark;
 void main(){gl_Position=vp*vec4(position,1.);mark=stamp;}`,
 `#version 300 es
 precision highp float;
 in vec3 mark;
 uniform sampler2D grit;
 out vec4 pixel;
 void main(){
   float l=abs(mark.x);
   float mask=1.-smoothstep(.633,1.,l);
   vec3 grain=texture(grit,vec2(mark.x*.093,mark.y*.761)).rgb;
   float lug=sin(mark.y*53.+l*3.8);
   float tread=1.-.275*smoothstep(.18,.871,lug);
   float a=mark.z*mask*clamp(.25+1.47*grain.r,.0,1.15)*tread;
   pixel=vec4(.086,.067,.052,a);
 }`);
 const vao=gl.createVertexArray(),vbo=gl.createBuffer();
 const count=120,vertices=new Float32Array(6*6*count*2);
 const previous=[];
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<2;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,12*i);
 }
 return (x,reset)=>{
  if(reset)previous.length=0;
  const v=x.vehicle,last=previous.at(-1);
  const sweep=Math.abs(v.side-v.slip*1.275);
  const press=Math.min(1,v.rearLock*1.13+sweep*.144);
  const gravel=k==="fin"||k==="sar"||(k==="por"&&v.rough>.57);
  const imprint=gravel?.207:k==="swe"?.26:k==="wal"?.193:k==="alp"?.066:0;
  const force=v.grounded&&!v.ford?Math.min(1,imprint+.49*press):0;
  const step=last?Math.hypot(v.pivots[0][0]-last.hub[0][0],v.pivots[0][1]-last.hub[0][1]):0;
  if(!last||step>.096||last.touch!==v.grounded){
   const width=.116+.072*press;
   previous.push({t:x.t,hub:v.pivots,force,travel:(last?.travel||0)+step,touch:v.grounded,
     cross:[v.model[0]*width,v.model[1]*width,v.model[2]*width]});
  }
  while(previous.length>count||previous.length&&x.t-previous[0].t>6.8)previous.shift();
  let n=0;
  for(let i=1;i<previous.length;i++){
   const a=previous[i-1],b=previous[i];
   if(!a.force||!b.force||b.travel-a.travel>2.15)continue;
   for(let j=0;j<2;j++){
    function corner(sample,d){
     const p=sample.hub[j],across=sample.cross;
     const fade=Math.min(1,(6.8-x.t+sample.t)*.8);
     vertices[n++]=p[0]+across[0]*d;
     vertices[n++]=p[1]+across[1]*d;
     vertices[n++]=p[2]+across[2]*d+.017;
     vertices[n++]=d;vertices[n++]=sample.travel;vertices[n++]=sample.force*fade;
    }
    corner(a,-1);corner(a,1);corner(b,1);
    corner(a,-1);corner(b,1);corner(b,-1);
   }
  }
  if(n===0)return;
  gl.useProgram(pipeline.p);gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices,0,n);
  gl.uniformMatrix4fv(pipeline.u.vp,false,x.world);
  gl.drawArrays(gl.TRIANGLES,0,n/6);
 };
}

// V34 contact-plume system. The simulation's chassis/tyre pose and slip are
// the sole emission source. Dust/powder, solid grains, and atomised liquid
// have separate optical density, launch distributions and air drag.
function sprayMaterial(k,v){
 const off=Math.min(1,Math.max(0,v.off||0)),ice=k==="swe"?v.grip<.49:v.grip<.65;
 if(v.ford)return {kind:"water",material:2,rgb:[.69,.73,.70],base:1.52,life:1.12,rise:3.85,growth:.72,alpha:.54,grit:3,depth:v.sprayDepth??.15};
 if(k==="fir"&&off<.38)return {kind:"water",material:2,rgb:[.73,.81,.85],base:.74+off*.15,life:.79,rise:1.6,growth:.57,alpha:.35,grit:3,depth:.009+off*.027};
 if(k==="swe"||(k==="alp"&&ice))return {kind:"snow",material:1,rgb:[.92,.96,1.0],base:ice?.36:.98,life:1.62,rise:2.05,growth:.94,alpha:ice?.29:.49,grit:2,depth:ice?.018:.072};
 if(k==="wal"||k==="fir")return {kind:"mud",material:3,rgb:[.40,.32,.235],base:.88,life:.94,rise:1.32,growth:.49,alpha:.25,grit:1,depth:.04+off*.045};
 if(k==="fin"||k==="sar"||(k==="por"&&v.rough>.52)||off>.17)
   return {kind:"dust",material:0,rgb:k==="fin"?[.70,.62,.49]:k==="sar"?[.77,.61,.42]:[.79,.67,.48],
      base:1.04,life:2.38,rise:1.28,growth:1.17,alpha:.53,grit:1,depth:.035+off*.045};
 return {kind:"dry",material:0,rgb:[.62,.64,.65],base:0,life:.52,rise:.20,growth:.28,alpha:.05,grit:0,depth:0};
}
function sprayForces(v,id){
 const side=id?1:-1,roll=v.rearWheelSpeed??v.velocity*(1-v.rearLock);
 const longitudinal=v.velocity+side*.785*v.slip, lateral=v.side-1.275*v.slip;
 const shear=Math.hypot(longitudinal-roll,lateral);
 const beta=Math.atan2(lateral,Math.max(.1,Math.abs(longitudinal)));
 return {rolling:Math.abs(roll),longitudinal,lateral,shear,beta,side,
    energy:Math.min(1.8,.05*shear+.64*Math.abs(Math.sin(beta))+.24*v.rearLock)};
}
function makeTrail(gl,k,small,compile){
 // V35 keeps the broad V33 grit-textured cloud *and* the V34 irregular
 // fine spray. Isolated pools ensure finer grains cannot evict the old
 // plume, and the old plume cannot consume the new granular budget.
 const cap=small?320:640,broadCap=small?54:106,cloudCap=small?58:116,
  grainCap=cap-broadCap-cloudCap,stride=12,values=new Float32Array(stride*cap);
 const broad=[],dust=[],bits=[],offset=[0,0,0,0],seeds=[7123,6274,13951,31627],visible=[],cloudClock=[-9,-9,-9,-9],broadClock=[-9,-9,-9,-9];
 // Use the same world-space incident field as the surfaces, not a tint
 // chosen from the view direction. Constants specialize each stage once.
 const climate=typeof climates==="undefined"?[[-.55,.25,.8],[.54,.61,.69],[.73,.64,.53]]:climates[k];
 const vec3=v=>"vec3("+v.map(x=>Number(x).toFixed(5)).join(",")+")";
 const sun=vec3(climate[0]),stageFill=vec3(climate[1]),stageKey=vec3(climate[2]),night=k==="alp";
 const lamp=night&&typeof sceneryHeadlamps==="function"?sceneryHeadlamps(k):"vec3 headlamps(vec3 p){return vec3(0.);}";
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function random(i){
  seeds[i]=(Math.imul(seeds[i],1664525)+1013904223)>>>0;
  return seeds[i]/4294967296;
 }
 // Authoring constants for the approved V33 broad layer, used only
 // inside the V34 material classifier (a clean paved road is still clean).
 function oldVolume(material,v){
  if(material.kind==="water")return v.ford?{rgb:[.77,.78,.74],life:.70,rise:3.2,growth:.84,alpha:.28}:{rgb:[.67,.75,.79],life:.83,rise:1.55,growth:.82,alpha:.30};
  if(material.kind==="snow")return k==="swe"?{rgb:[.88,.93,.98],life:1.42,rise:2.1,growth:1.29,alpha:v.grip<.49?.27:.46}:{rgb:[.85,.90,.97],life:1.14,rise:1.65,growth:.95,alpha:.37};
  if(material.kind==="mud")return {rgb:[.49,.415,.31],life:1.04,rise:1.45,growth:.86,alpha:.35};
  return {rgb:k==="fin"?[.72,.62,.48]:k==="sar"?[.81,.64,.43]:[.83,.69,.49],life:1.98,rise:1.04,growth:1.82,alpha:.46};
 }
 const effect=compile("Tyre trail",`#version 300 es
 precision highp float;
 layout(location=0) in vec4 pos;
 layout(location=1) in vec4 tint;
 layout(location=2) in vec4 state;
 uniform mat4 vp,worldFromView;
 uniform vec4 groundPlane,sprayEye;
 ${night?`uniform vec4 stageAim,beamOrigin;
 ${lamp}`:`uniform mat4 vSun;
 uniform highp sampler2DShadow sunDepth;`}
 out vec2 uv;
 out float aboveGround;
 out vec3 lightField;
 ${night?"out vec3 localLight;":""}
 out vec4 color;
 flat out vec4 params;
 flat out vec2 illumination;
 void main(){
  vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  vec3 dx=normalize(worldFromView[0].xyz);
  vec3 dy=normalize(worldFromView[1].xyz);
  vec2 axis=vec2(cos(state.y),sin(state.y)),across=vec2(axis.y,-axis.x);
  // Pack the centre's exact ground clearance with its aspect. This keeps
  // the original interleaved 12 floats without a depth-texture feedback pass.
  bool volume=state.z<.5||state.z>4.5;
  float asp=volume?mod(state.w,16.):state.w;
  float baseHeight=volume?floor(state.w/16.)/128.*pos.w:9.;
  vec2 v=across*corner.x+axis*corner.y*asp;
  vec3 delta=pos.w*(v.x*dx+v.y*dy),p=pos.xyz+delta;
  aboveGround=baseHeight+dot(delta,vec3(-groundPlane.xy,1.));
  gl_Position=vp*vec4(p,1.);
  vec2 sl=vec2(dot(${sun},dx),dot(${sun},dy));
  illumination=vec2(dot(sl,across),dot(sl,axis));
  // Light at the *world position* of the spray, including sparse casts
  // across the broad puffs. Four existing billboard vertices, no light pass.
  vec3 sampleP=mix(pos.xyz,p,.67),toP=sampleP-sprayEye.xyz;
  float mu=dot(toP/max(length(toP),.001),normalize(${sun}));
  float g=.52,den=max(.12,1.+g*g-2.*g*mu);
  float phase=(1.-g*g)/(den*sqrt(den));
  float forward=phase/(1.65+phase);
  ${night?`float exposure=0.;
  vec3 dp=sampleP-beamOrigin.xyz;
  vec2 axis2=normalize(stageAim.xy+vec2(.00001));
  float ahead=dot(dp.xy,axis2),across2=dot(dp.xy,vec2(axis2.y,-axis2.x));
  // Very local rear lamps, not an ambient red fog behind the car.
  vec3 tailP=vec3(abs(across2)-.76,ahead+3.45,dp.z+.04);
  float tail=(1.-smoothstep(-.70,.22,ahead+3.27))/(1.+2.3*dot(tailP,tailP));
  localLight=headlamps(sampleP)+vec3(.83,.030,.009)*tail*(.045+.55*groundPlane.z);`:`vec3 st=(vSun*vec4(sampleP+normalize(${sun})*.065,1.)).xyz*.5+.5;
  float border=max(abs(st.x-.5),abs(st.y-.5));
  float exposure=1.;
  if(border<.494&&st.z>.001&&st.z<.999)
    exposure=mix(texture(sunDepth,vec3(st.xy,st.z-.00036)),1.,smoothstep(.425,.494,border));`}
  lightField=vec3(exposure,forward,mu);
  uv=corner;color=tint;params=state;
 }`,`#version 300 es
 precision highp float;
 in vec2 uv;
 in float aboveGround;
 in vec3 lightField;
 ${night?"in vec3 localLight;":""}
 in vec4 color;
 flat in vec4 params;
 flat in vec2 illumination;
 uniform sampler2D grit;
 out vec4 pixel;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
 float noise(vec2 q){vec2 c=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hash(c),hash(c+vec2(1,0)),f.x),mix(hash(c+vec2(0,1)),hash(c+1.),f.x),f.y);}
 void main(){
  float type=params.z,mat=floor(params.x),seed=fract(params.x)*94.;
  float r=length(uv);
  if(r>1.44)discard;
  float lit=clamp(.55+dot(uv,illumination)*.57,0.,1.);
  vec2 offset=vec2(seed,seed*.7631);
  float grit0=texture(grit,uv*.137+offset).r;
  float optical=0.;
  bool volume=type<.5||type>4.5;
  if(type>4.5){
   // V33's original broad soft plume: same falloff and two-scale real
   // grit sampling / curl function. It now shares V34 terrain softness,
   // per-material tint and directional illumination. Old and new layers
   // genuinely coexist; this is not a renamed V34 particle.
   vec2 tap=uv*.17+vec2(fract(params.x),fract(params.x)*1.83);
   float a=texture(grit,tap).r,b=texture(grit,tap*2.82).g;
   float fall=1.-smoothstep(.01,1.,dot(uv,uv));
   float curl=clamp(.67+(a-.48)*2.25+(b-.5)*.9,.03,1.32);
   float contact=smoothstep(.045,.29,aboveGround);
   float edge=1.-smoothstep(.84,1.,max(abs(uv.x),abs(uv.y)));
   optical=clamp(fall*curl,0.,1.);
   pixel=vec4(color.rgb*(.83+.28*b),color.a*fall*fall*curl*contact*edge);
  }else if(type<.5){
   // A broken, translucent volume, not a soft-edged coloured disc.
   // Two lengths of turbulent structure, asymmetric erosion and an inward
   // optical-depth gradient give rolling folds with illuminated shoulders.
   float coarse=noise(uv*3.15+offset);
   float wrinkle=noise((uv+vec2(coarse,-coarse)*.25)*8.2+offset*1.39);
   float wisps=texture(grit,uv*.39+offset*.13).g;
   float outline=1.04-r+.31*(coarse-.53)+.14*(wrinkle-.48);
   float density=smoothstep(-.015,.54,outline);
   float cell=clamp((coarse*.83+wrinkle*.27+wisps*.26-.26)*1.43,.03,1.28);
   float fade=(1.-smoothstep(.71,1.0,r))*(1.-smoothstep(.78,1.0,max(abs(uv.x),abs(uv.y))));
   // Terrain-depth intersection used to slice an illuminated cloud
   // at a hard horizontal boundary. Before the opaque depth test reaches
   // the local contact plane the volume has already become transparent.
   float softContact=smoothstep(.045,.29,aboveGround);
   float op=color.a*pow(density,1.17)*cell*fade*softContact;
   // Subtle volume self-shadowing and warm/blue backscatter driven by the
   // active stage's actual sun vector, with no emissive silver outlines.
   float bright=.88+.25*lit+.17*wrinkle+.07*grit0-.10*density;
   if(mat==1.)bright=.84+.22*lit+.10*wrinkle;              // soft snow
   if(mat==2.){bright=.78+.22*lit+.11*wisps;op*=.72;}      // water mist
   if(mat==3.)bright*=.88;                                // muddy aerosol
   optical=clamp(density*cell*fade,0.,1.);
   pixel=vec4(color.rgb*bright,op);
  }else if(type<1.5){
   // Angular stone and irregular wet aggregate, three differently lit facets
   // and fine surface texture. In motion individual sizes are centimetric.
   float h1=hash(vec2(seed,1.31)),h2=hash(vec2(seed,7.73));
   float shape=max(abs(uv.x+.14*uv.y)+(.21+.22*h1)*abs(uv.y),abs(uv.y-.13*uv.x)+(.13+.32*h2)*abs(uv.x));
   float mask=1.-smoothstep(.73,.99,shape);
   float fac=uv.y>uv.x*.39-.08?.88:uv.x>-.20?.62:.43;
   if(mat==3.)fac=mix(.42,.82,smoothstep(-.18,.36,uv.y))+.22*pow(max(0.,lit),7.);
   pixel=vec4(color.rgb*(fac+.31*lit+.19*grit0),color.a*mask);
  }else if(type<2.5){
   // Snow aggregates have ragged lobes rather than white circles. Tiny
   // soft clumps remain distinct as the larger powder flakes atomise.
   float n=noise(uv*5.8+offset);
   float cover=(1.-smoothstep(.66,1.0,r+.52*(n-.5)))*smoothstep(.17,.55,n+.11);
   float facet=.68+.20*lit+.15*grit0;
   pixel=vec4(color.rgb*facet,color.a*cover*.91);
  }else{
   // Oriented, tapering droplets: a transparent watery core, bright leading
   // reflection and dark side. Avoid neon rods or long white laser streaks.
   float sheet=step(3.5,type);
   float wav=sheet*.17*sin(uv.y*7.4+seed);
   float waist=mix(.29,.92,smoothstep(-1.,.65,uv.y));
   float profile=abs(uv.x+wav)/waist;
   float edge=1.-smoothstep(.36,.98,profile);
   float tip=smoothstep(-1.,-.58,uv.y)*(1.-smoothstep(.71,1.,uv.y));
   float glare=pow(clamp(lit*.90+.09,0.,1.),4.)*smoothstep(-.40,.52,uv.y);
   float torn=sheet>0.?smoothstep(.07,.56,noise(uv*vec2(7.,11.)+offset)+.13):1.;
   vec3 dye=mix(color.rgb*.61,min(vec3(.91),color.rgb*1.10+.035),clamp(.48*edge+glare*.58,0.,1.));
   pixel=vec4(dye,color.a*edge*tip*torn*(.57+.31*glare));
  }
  if(pixel.a<.0065)discard;
  // Approximate one-scatter + skylight at optical depth. Dense centres
  // self-shadow; forward scattering lights the fine veil facing the sun.
  // The ten-centimetre motes do not acquire a screen-space glow.
  float sunlight=lightField.x,phase=lightField.y;
  vec3 scattered;
  ${night?`float aperture=volume?.86+.25*(1.-optical):1.06;
  vec3 fill=${stageFill}*(volume?.27:.32);
  scattered=pixel.rgb*(fill+localLight*aperture);
  if(mat==2.)scattered+=localLight*(volume?.035:(.055+.15*lit));`:`vec3 sky=${stageFill};
  vec3 key=${stageKey};
  float orientation=.52+.48*lit;
  float shoulder=volume?(1.-.43*optical):.86;
  float aniso=volume?(mat==0.?1.75:mat==1.?1.18:mat==2.?1.45:.42):.34;
  vec3 tint=mat==0.?vec3(1.15,1.01,.78):mat==1.?vec3(1.03,1.01,.99):vec3(1.);
  vec3 indirect=sky*(volume?.78-.16*optical:.75);
  if(mat==1.){indirect=sky*vec3(.94,1.,1.075)*(volume?1.22-.09*optical:1.09);key=mix(key,vec3(dot(key,vec3(.23,.65,.12))),.58);}
  vec3 direct=key*(.68*orientation+phase*phase*aniso*2.7*tint)*shoulder;
  scattered=pixel.rgb*(indirect+sunlight*direct);
  if(mat==2.&&!volume)scattered+=sunlight*key*.07*pow(lit,6.); `}
  // Modulate extinction, not brightness, to restore a coherent body in
  // overlapping broad/fine clouds while keeping the wind-torn rims clear.
  if(volume){float tau=pixel.a*(type>4.5?1.35:1.55)*(mat==2.?.94:1.);
    pixel.a=1.-exp(-tau);}
  float peak=max(max(scattered.r,scattered.g),scattered.b);
  float shoulderRGB=peak>.81?(.81+.19*(1.-exp(-max(0.,peak-.81)/.19)))/peak:1.;
  #ifdef RALLY_HDR
  // The overlapping dust and powder integrate in unclipped linear light.
  // No premature per-particle display-white compression.
  pixel.rgb=scattered;
  #else
  pixel.rgb=scattered*shoulderRGB;
  #endif
 }`);
 const vao=gl.createVertexArray(),vbo=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 gl.bufferData(gl.ARRAY_BUFFER,values.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<3;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,stride*4,16*i);gl.vertexAttribDivisor(i,1);
 }
 let prev=null;
 function ground(v,p){
  const f=v.sprayGround?.(p[0],p[1]);
  return Number.isFinite(f)?f:p[2]-.05;
 }
 function source(x){
  const v=x.vehicle,material=sprayMaterial(v.worldMaterial?.typ||k,v),wet=material.kind==="water",snow=material.kind==="snow",mud=material.kind==="mud",old=oldVolume(material,v);
  const speed=clamp((Math.max(v.speed,v.burnSpeed||0)-.75)/23,0,1);
  if(!v.grounded||speed<=0||material.base<=0){offset.fill(0);return}
  const dt=prev?x.t-prev.t:0;
  if(prev&&!prev.vehicle.grounded)offset.fill(0);
  const ca=Math.cos(v.angle),sa=Math.sin(v.angle);
  const deep=wet?clamp(material.depth/.16,0,1):0;
  for(let i=0;i<(v.ford?4:2);i++){
   const rear=i<2,rawForce=sprayForces(v,i%2),rand=()=>random(i);
   // Front wet tyres roll and steer; rear axle is the power/slip source.
   const rolling=rear?rawForce.rolling:Math.abs(v.frontWheelSpeed??v.velocity);
   const lat=rear?rawForce.lateral:v.side+1.275*v.slip;
   const shear=rear?rawForce.energy:clamp(.048*Math.abs(lat),0,.45);
   const spin=rear?Math.max(0,rolling-Math.abs(rawForce.longitudinal)):0;
   const power=rear?(.20*clamp(v.throttle||0,0,1)+.035*spin):0;
   const amount=clamp(material.base*(.32+.68*speed)*(.74+.26*Math.min(1,rolling/15))+
      .78*shear+power+deep*.45,0,1.85);
   if(amount<.065)continue;
   const dst=v.pivots[i],from=(!prev||!prev.vehicle.grounded)?dst:prev.vehicle.pivots[i];
   const distance=Math.hypot(dst[0]-from[0],dst[1]-from[1],dst[2]-from[2]);
   if(distance>Math.max(4,1.8*v.speed*Math.max(.017,dt)+1)){offset[i]=0;continue}
   const pitch=(small?.30:.19)/(.54+.64*amount);
   offset[i]+=rear&&v.burnSpeed?Math.max(distance,v.burnSpeed*Math.max(0,dt)*.65):distance;
   const count=prev?Math.min(26,Math.floor(offset[i]/pitch)):1;offset[i]%=pitch;
   for(let j=0;j<count;j++){
    // Distributed births at their previous physical contact instead of
    // launching the entire stream from the car's latest screen position.
    const f=(j+.5)/count,born=x.t-Math.max(0,dt)*(1-f);
    const raw0=from.map((m,n)=>m+(dst[n]-m)*f),dir=Math.sign(v.velocity||1);
    // Release along the tyre tread a few centimetres behind the axle,
    // with a random contact-patch width and no origin under the surface.
    const raw=[raw0[0]-sa*.15*dir,raw0[1]-ca*.15*dir,raw0[2]];
    const jitter=(rand()-.5)*.185;raw[0]+=ca*jitter;raw[1]-=sa*jitter;
    const floor=ground(v,raw);raw[2]=Math.max(raw[2],floor)+.035;
    const shade=(.73+.32*(x.ambient??.65))*(.88+.21*rand());
    const motes=small?4:6;
    for(let m=0;m<motes;m++){
     const legacy=m===0,cloud=m<2,r=rand(),r2=rand();
     // Budget one loosely overlapping layer of legacy soft dust and one
     // more structured V34 mist. The faster ballistic subdivisions then
     // produce 2×/4× as many fine fragments per sampled physical contact.
     if(legacy){const period=v.ford?(small?.043:.032):(small?.029:.024);if(born-broadClock[i]<period)continue;broadClock[i]=born;}
     else if(cloud){const period=(v.ford?(small?.068:.051):snow?(small?.065:.047):(small?.051:.039));if(born-cloudClock[i]<period)continue;cloudClock[i]=born;}
     const type=legacy?5:cloud?0:wet&&deep>.22&&rand()<.23?4:material.grit;
     const sideKick=rawForce.side*(legacy?.42+rand()*1.04+speed*.62+(deep*2.2):.24+rand()*(wet?1.0+4.3*deep:.86)+speed*(wet?1.05:.62));
     const sideways=sideKick+lat*(legacy?.50:cloud?.39:.73)+(rand()-.5)*(wet?1.3:.78);
     const longitudinal=-((legacy?.44:.20)+rolling*(legacy?.10:cloud?.064:wet?.13:.18)+.10*Math.abs(rawForce.longitudinal-(v.rearWheelSpeed??v.velocity))+rand()*(.7+shear*1.9)+deep*(.8+rand()*2.8))*dir;
     const vx=sideways*ca+longitudinal*sa,vy=longitudinal*ca-sideways*sa;
     let vz,size,life,alpha,aspect,drag,grav;
     if(legacy){
      // Preserve the broader, more diffuse V33 appearance and growth
      // with V34's contact/drag and smaller intensity for muddy surfaces.
      vz=old.rise*(.40+rand()*.88)+.4*shear+deep*1.4;
      size=.24+rand()*(snow?.39:wet?.26:.40);
      life=old.life*(.65+.65*r);
      alpha=Math.min(.92,old.alpha*Math.min(1.38,amount)*(.88+.12*speed)*(mud?.83:wet&&!v.ford?.88:1.13));
      aspect=.76;drag=wet?1.78:snow?1.12:.83;grav=wet?1.62:snow?.67:.42;
     }else if(cloud){
      vz=material.rise*(.24+rand()*.47)+.35*shear+deep*.65;size=(snow?.19:wet?.115:.17)+rand()*(snow?.25:wet?.19:.24);
      life=material.life*(.66+.58*r);alpha=material.alpha*Math.min(1.30,amount)*(.69+.31*speed)*.79;aspect=.68+.45*r2;drag=wet?3.0:snow?1.48:1.16;grav=snow?.62:wet?1.4:.33;
     }else if(wet){
      // Mixed coarse spray streaks, small ballistic beads and bright breakup
      // in the high-speed lateral bow wave of a real ford.
      vz=(.48+rand()*1.05)*material.rise+.65*shear+deep*(.6+rand()*1.8);
      size=(type===4?.009+.012*r:.0045+.010*r*r)*(1+.46*deep);life=.25+.46*r2+.15*deep;alpha=type===4?.42+.31*speed:.54+.35*speed;
      aspect=type===4?3.3+rand()*(2.1+deep*2.1):1.3+rand()*(2.6+deep*1.35);drag=1.20+rand()*.95;grav=9.81;
     }else{
      vz=material.rise*(.63+rand()*1.12)+.45*shear;size=(snow?.006:mud?.005:.005)+(snow?.022:mud?.015:.019)*r*r;
      life=.32+.47*r2;alpha=snow?.68:mud?.88:.88;aspect=.67+.66*rand();drag=snow?1.72:mud?.94:.42;grav=snow?7.7:9.81;
     }
     const grainShade=cloud?1:snow?.99:mud?.78:.70+.28*r;
     const obj={raw,vx,vy,vz,life,size,born,type,cloud,seed:rand(),spin:(rand()-.5)*(wet?.2:7.1),alpha,aspect,drag,grav,
       growth:legacy?old.growth*(.65+.50*speed+.22*shear):cloud?material.growth*(.73+.27*speed+.15*shear):0,mat:material.material,
       rgb:(legacy?old.rgb:material.rgb).map(c=>c*shade*grainShade),floor};
     (legacy?broad:cloud?dust:bits).push(obj);
    }
   }
  }
 }
 return (x,reset,sceneSun)=>{
  if(reset||prev&&x.t<prev.t){prev=null;broad.length=dust.length=bits.length=0;offset.fill(0);cloudClock.fill(-9);broadClock.fill(-9);seeds.splice(0,4,7123,6274,13951,31627)}
  if(!prev||prev.t!==x.t)source(x);prev=x;
  if(broad.length>broadCap)broad.splice(0,broad.length-broadCap);
  if(dust.length>cloudCap)dust.splice(0,dust.length-cloudCap);
  if(bits.length>grainCap)bits.splice(0,bits.length-grainCap);
  visible.length=0;
  const vv=x.vehicle,dx=x.inv.slice(0,3),dy=x.inv.slice(4,7);
  const lx=Math.hypot(...dx)||1,ly=Math.hypot(...dy)||1;
  for(const data of [broad,dust,bits])for(let i=data.length-1;i>=0;i--){
   const p=data[i],t=x.t-p.born,a=t/p.life;
   if(a>=1||a<0){data.splice(i,1);continue}
   // Horizontal aerodynamic drag and gravity integrated analytically,
   // so a recorded run gets the same trajectories at any display rate.
   const decay=Math.exp(-p.drag*t),travel=(1-decay)/p.drag;
   const px=p.raw[0]+p.vx*travel,py=p.raw[1]+p.vy*travel;
   let z=p.raw[2]+p.vz*travel-p.grav*(t-travel)/p.drag;
   const sf=vv.sprayGround?.(px,py),floor=Number.isFinite(sf)?sf:p.floor;
   if(!p.cloud&&z<floor+p.size*.29){data.splice(i,1);continue}
   if(p.cloud){if(z<floor-.25){data.splice(i,1);continue}z=Math.max(z,floor+.10+p.size*.24)}
   const dist=Math.hypot(px-x.eye[0],py-x.eye[1],z-x.eye[2]);
   const fade=clamp((dist-.57)*1.24,0,1);
   if(!fade)continue;
   const radius=p.size+(p.cloud?Math.min(p.type===5?(p.mat===0?2.4:p.mat===1?1.92:1.20):2.1,t*p.growth):0);
   const bornFade=p.cloud?clamp(.48+t*9,0,1):1;
   const opacity=p.alpha*Math.pow(1-a,p.cloud?1.18:.55)*fade*bornFade;
   if(opacity<.006||dist>93)continue;
   const vz=(p.vz+p.grav/p.drag)*decay-p.grav/p.drag;
   const vx=p.vx*decay,vy=p.vy*decay;
   const xx=(vx*dx[0]+vy*dx[1]+vz*dx[2])/lx,yy=(vx*dy[0]+vy*dy[1]+vz*dy[2])/ly;
   const angle=Math.atan2(yy,xx)+(!p.cloud&&p.type<3?p.seed*6.283+p.spin*t:p.cloud?p.spin*t*.12:0);
   const asp=p.type>=3&&p.type<5?p.aspect*clamp(.75+.058*Math.hypot(vx,vy,vz),.75,1.45):p.aspect;
   const packed=p.cloud?Math.floor(clamp((z-floor)/Math.max(.01,radius),0,7)*128)*16+asp:asp;
   visible.push({dist,px,py,z,radius,opacity,p,angle,asp:packed,seed:(p.seed+.023*t)%1});
  }
  // Correct alpha ordering by world distance, not reverse birth order.
  // One draw call, original 48 B stride and explicitly bounded V35 budget.
  visible.sort((a,b)=>b.dist-a.dist);
  let n=0;for(const v of visible){const p=v.p;values.set([v.px,v.py,v.z,v.radius,...p.rgb,v.opacity,p.mat+v.seed,v.angle,p.type,v.asp],n*stride);n++}
  if(!n)return;
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,values,0,stride*n);gl.useProgram(effect.p);
  gl.uniformMatrix4fv(effect.u.vp,false,x.world);gl.uniformMatrix4fv(effect.u.worldFromView,false,x.inv);
  // Actual four contact points reconstruct the longitudinal/crossfall
  // plane. The centre margin uses the indexed rendered terrain itself.
  const p=vv.pivots,a=p[1].map((v,i)=>v-p[0][i]),b=p[2].map((v,i)=>v-p[0][i]);
  const det=a[0]*b[1]-a[1]*b[0];
  const gx=Math.abs(det)>1e-5?clamp((a[2]*b[1]-b[2]*a[1])/det,-1.3,1.3):0;
  const gy=Math.abs(det)>1e-5?clamp((a[0]*b[2]-b[0]*a[2])/det,-1.3,1.3):0;
  gl.uniform4f?.(effect.u.groundPlane,gx,gy,vv.brake||0,0);
  if(effect.u.sprayEye!=null)gl.uniform4f(effect.u.sprayEye,x.eye[0],x.eye[1],x.eye[2],1);
  if(sceneSun&&effect.u.vSun!=null)gl.uniformMatrix4fv(effect.u.vSun,false,sceneSun);
  if(x.weather)RallyWorldWeather.uniforms(gl,effect.u,x.weather);
  if((night||x.weather)&&x.chassis&&effect.u.beamOrigin!=null){
   const a=x.chassis;
   gl.uniform4f(effect.u.beamOrigin,a[12]+a[4]*1.63,a[13]+a[5]*1.63,a[14]-.565+a[6]*1.63,1);
   gl.uniform4f(effect.u.stageAim,a[4],a[5],a[6],1);
  }
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);
 };
}

 const dryRain={beads:[],empty:new Float32Array(0),advance(){return this.empty}};
 return {all,find,active,parse,fetchPack,surface,roadFeelProfile,suspension,inSight,prepareBackdrop,landscapePages,landscapePlanes,preloadFrusta,plantVisible,insidePlant,insideLandscape,prepareLandscape,drawLandscape,plantPages,compactTreeMeshes:botanicalTrees,treeModels,coverage,shade,maps,makeSun,groundCover,dryRain,files,sedan,fleet,chaseFrame,cinematicFrame,chaseDefaults,normalizeChase,adjustChase,makeVehicle,chaseLens}
})();
/* END_TOUR_MODULE *//* WORLD_BARRIER_CONTACTS */
// World-space roadside contacts. Inputs are the *rendered* earth faces and grove
// instances; no second map, station-based fence, or global lateral road clamp.
// Rigid scenery and anchored crowd netting participate. Streamers, fans, flags and
// reflector boards are not concrete barriers. Snowbanks remain drivable terrain.
const RallyBarriers=(()=>{
 const cell=10, skin=.006, key=(x,y)=>x*1048576+y;
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1], clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 // Mid-body half-width, front/rear bumper reach and roof, in metres from
 // opaque sedan meshes in chase-frame coordinates. Mirrors do not snag fences.
 const dimensions={works:[.937,2.367,2.382,1.712],i20:[.910,2.035,1.958,1.443],
                   gr:[1.007,2.227,1.956,1.590],a3:[1.001,2.212,2.202,1.465]};
 const meshTags=new Set([21,22,23,27,31,33,36,41,44]);
 function bounds(p){let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,z=Infinity,Z=-Infinity;
  for(const v of p){l=Math.min(l,v[0]);r=Math.max(r,v[0]);b=Math.min(b,v[1]);t=Math.max(t,v[1]);z=Math.min(z,v[2]);Z=Math.max(Z,v[2]);}return [l,r,b,t,z,Z]}
 function bins(b,fn){for(let x=Math.floor(b[0]/cell);x<=Math.floor(b[1]/cell);x++)for(let y=Math.floor(b[2]/cell);y<=Math.floor(b[3]/cell);y++)fn(key(x,y));}
 function axes(p){const a=[];
  for(let i=0;i<p.length;i++){const j=(i+1)%p.length,dx=p[j][0]-p[i][0],dy=p[j][1]-p[i][1],n=Math.hypot(dx,dy);if(n<.0001)continue;
   const d=[-dy/n,dx/n];if(!a.some(t=>Math.abs(dot(d,t))>.9999999))a.push(d);}return a;}
 function insert(index,p,kind){const b=bounds(p),shape={p,b,kind};index.shapes.push(shape);
  bins(b,k=>{if(!index.cells.has(k))index.cells.set(k,[]);index.cells.get(k).push(shape)});return shape;}
 function prepare(assets){
  const course=assets['course.json'],buf=assets['earth.raw'];if(!course||!buf||course.roadside)return;
  const v=new Float32Array(buf),index={cells:new Map(),shapes:[],rideCells:new Map(),props:[]};
  // Packed scenery has no scene graph. Recognise complete authored props
  // (never classify individual triangles by size), preserving fixed fences,
  // German range stones and any unrecognised geometry as rigid.
  const ranges=(i,count)=>{let a=[];for(let j=i;j<i+count*48;j+=12)a.push([v[j],v[j+1],v[j+2]]);return bounds(a)};
  const proxy=(i,count,kind,mass,fold,stone=false)=>{
   const b=ranges(i,count),x=(b[0]+b[1])*.5,y=(b[2]+b[3])*.5,g={first:i,length:count*48,b,x,y,kind,mass,fold,spring:fold&&mass<=20};
   index.props.push(g);
   if(stone){
    const faces=[];
    for(let j=i;j<i+count*48;j+=48)for(const [a,c,d] of [[j,j+12,j+24],[j,j+24,j+36]]){
     const ax=v[c]-v[a],ay=v[c+1]-v[a+1],bx=v[d]-v[a],by=v[d+1]-v[a+1],det=ax*by-ay*bx;
     if(Math.abs(det)>1e-7)faces.push([v[a],v[a+1],v[a+2],by/det,-bx/det,-ay/det,ax/det,v[c+2]-v[a+2],v[d+2]-v[a+2]]);
    }
    g.surfaces=faces;bins(b,k=>{if(!index.rideCells.has(k))index.rideCells.set(k,[]);index.rideCells.get(k).push(g)});
   }
   // Use exact side faces, including the neck and reflective trim.
   for(let j=i;j<i+count*48;j+=48){const o=face(j,kind);if(o)o.prop=g;}
   return g;
  };
  const shade=(i,r,g,b)=>Math.abs(v[i+8]-r)<.008&&Math.abs(v[i+9]-g)<.008&&Math.abs(v[i+10]-b)<.008;
  const has=(i,k,tag)=>i+k*48+11<v.length&&v[i+k*48+11]===tag;
  const face=(i,tag)=>{
   const p=[];for(let k=0;k<48;k+=12)p.push([v[i+k],v[i+k+1],v[i+k+2]]);
   // Horizontal roofs and pavement are not vertical obstacles. The actual
   // sloped side faces of stones remain, including their segmented contours.
   if(Math.abs(v[i+5])>.957||bounds(p)[5]-bounds(p)[4]<.008)return;
   return insert(index,p,tag);
  };
  const xyz=(a,b)=>v[a]===v[b]&&v[a+1]===v[b+1]&&v[a+2]===v[b+2];
  for(let i=0;i<v.length;i+=48){
   const tag=v[i+11];
   if(!course.stage&&tag===0){
    // The original road pins use two five-sided bands. By contrast the
    // similar-looking 1.54 m timber fence uprights carry five wire rails.
    let count=0,m=0;
    if(shade(i,.86,.16,.06)&&has(i,9,0)&&shade(i+240,1,.96,.81)){count=10;m=11}
    else if(shade(i,.71,.63,.53)&&has(i,4,0)){count=5;m=16}
    else if(shade(i,.80,.81,.82)&&has(i,5,6)){count=6;m=76}
    if(count){proxy(i,count,'marker',m,true);i+=(count-1)*48;continue;}
    face(i,'fir-fence/post');continue;
   }
   if(tag===21&&course.stage?.typ!=='ger'&&has(i,9,21)){
    // Five sides and five alternating crown triangles, all one low outcrop.
    // Keep taller/wider boulders rigid. Model wheel/underbody support on the
    // real triangles of stones small enough to ride up, not a vertical wall.
    const closed=xyz(i+48+24,i+9*48+24)&&xyz(i,i+8*48+12);
    if(closed){const b=ranges(i,10),h=b[5]-b[4],w=b[1]-b[0],l=b[3]-b[2];
     if(h<=.49&&Math.max(w,l)<=1.32){proxy(i,10,'low-stone',clamp(w*l*h*1000,85,530),false,true);i+=9*48;continue;}
    }
   }
   if(meshTags.has(tag)){face(i,({21:'stone',22:'building',23:'building',27:'timber',31:'guardrail',33:'safety-net',36:'wall',41:'bale',44:'building'})[tag]);continue;}
   if(tag!==20)continue;
   // Boxes have four ordered vertical sides plus a lid. This semantic
   // signature distinguishes both types of concrete block from a banner or
   // a flag quad sharing material 20. Measure complete flexible marker assemblies separately.
   if(i+240<=v.length&&v[i+203]===20&&xyz(i+12,i+48)&&xyz(i+60,i+96)&&xyz(i+108,i+144)&&xyz(i+156,i)){
    const w=Math.hypot(v[i]-v[i+12],v[i+1]-v[i+13]),l=Math.hypot(v[i+12]-v[i+60],v[i+13]-v[i+61]);
    if(Math.min(w,l)>.20&&Math.max(w,l)>.40)for(let k=0;k<4;k++)face(i+48*k,'block');
    else if(w<.18&&l<.18){
     const h=v[i+26]-v[i+2],sameBox=k=>has(i,k+4,20)&&Math.abs(v[i+k*48]-v[i])<.18&&Math.abs(v[i+k*48+1]-v[i+1])<.18;
     let count=0,m=10;
     // Colours below are of the first (87%-lit) face, as packed. No
     // incidental rail, building, flag or bridge support is made yielding.
     if(has(i,10,34)&&Math.abs(w-.062)<.005){count=11;m=88} // paired chevron legs + sign
     else if(has(i,5,39)||has(i,5,35)||has(i,5,6)){count=6;m=67}
     else if(h>.99&&h<1.10&&Math.abs(w-.122)<.005&&has(i,5,40)&&has(i,6,40)&&has(i,7,37))count=8;
     else if(Math.abs(w-.042)<.004&&Math.abs(h-1.2)<.01&&shade(i,.661,.200,.139))count=5;
     else if(Math.abs(w-.14)<.004&&Math.abs(h-.73)<.01&&sameBox(5)){count=10;m=16}
     else if(course.stage?.typ==='wal'&&Math.abs(w-.079)<.003&&Math.abs(h-.27)<.004&&[5,10,15,20,25].every(sameBox)){count=30;m=13} // striped ford depth wand

     if(count){proxy(i,count,'marker',m,true);i+=(count-1)*48;continue;}
    }
    i+=48*4;continue;
   }
   // The two unpainted timber/wire fence runs next to the Sweet Lamb ford
   // use generic material 20, unlike its soft marshal tape (material 32).
   if(course.stage?.typ==='wal'&&Math.abs(v[i+8]-.38)<.002&&Math.abs(v[i+9]-.37)<.002)face(i,'timber');
  }
  const grove=assets['grove.raw'],groups=assets['grove.json'];
  if(grove&&groups){const g=new Float32Array(grove),n=groups.slice(0,10).reduce((s,x)=>s+x,0);
   for(let j=0;j<n*12;j+=12){
    const x=g[j],y=g[j+1],z=g[j+2],r=.23*Math.hypot(g[j+4],g[j+5]);
    // Low-poly trunk proxy, not a canopy-sized collision radius.
    const b=[x-r,x+r,y-r,y+r,z-.08,z+Math.max(3,7*g[j+6])],o={b,kind:'trunk',x,y,r};
    index.shapes.push(o);bins(b,k=>{if(!index.cells.has(k))index.cells.set(k,[]);index.cells.get(k).push(o)});
   }
  }
  Object.defineProperty(course,'roadside',{value:index,configurable:true});
 }
 // Register only low-stone triangles with the wheel/underbody height query;
 // same vertices as the visible stone, no new height field on the roadway.
 function finishTerrain(c){
  const idx=c?.roadside;if(!idx?.rideCells.size||!c.heightAt||idx.hasFloor)return;idx.hasFloor=true;
  const base=c.heightAt;c.heightAt=(x,y)=>{let z=base(x,y),lo=z??-Infinity;
   for(const g of idx.rideCells.get(key(Math.floor(x/cell),Math.floor(y/cell)))||[]){
    const b=g.b;if(x<b[0]||x>b[1]||y<b[2]||y>b[3])continue;
    for(const f of g.surfaces){const dx=x-f[0],dy=y-f[1],u=dx*f[3]+dy*f[4],v=dx*f[5]+dy*f[6];
     if(u>=0&&v>=0&&u+v<=1)lo=Math.max(lo,f[2]+u*f[7]+v*f[8]);}
   }return Number.isFinite(lo)?lo:z;
  };
 }
 function reset(r){r._propRun={down:new Set(),touch:new Set(),springs:new Map(),events:[]};r.impactSerial??=0;r.lastImpactStrength=0;r.lastImpactKind=null;}
 function event(r,kind,strength){r.impactSerial=(r.impactSerial||0)+1;r.lastImpactKind=kind;r.lastImpactStrength=clamp(strength,0,1);}
 function world(course,d,lat){const a=ie(course,d),s=Math.sin(a[3]),c=Math.cos(a[3]);return [a[0]+c*lat,a[1]-s*lat,a[2]+a[4]*lat,a[3]];}
 function begin(r){r.barrierTouch=null;if(!r._propRun)reset(r);
  if(!r.c.roadside)return;const p=world(r.c,r.d,r.lat);r._barrierStart=[p[0],p[1],r.airborne&&Number.isFinite(r.airWorld)?r.airWorld:p[2]+(r.heave||0),p[3]+r.yaw,r.d];}
 function body(a,d){
  const [w,f,b]=d,s=Math.sin(a),c=Math.cos(a),cut=.25;
  const p=[[-w+cut,f],[w-cut,f],[w,f-cut],[w,-b+cut],[w-cut,-b],[-w+cut,-b],[-w,-b+cut],[-w,f-cut]]
    .map(([x,y])=>[c*x+s*y,-s*x+c*y]);return {p,axes:axes(p)};
 }
 function project(p,a){let lo=Infinity,hi=-Infinity;for(const v of p){const d=dot(a,v);if(d<lo)lo=d;if(d>hi)hi=d;}return [lo,hi]}
 function zclip(p,h,above){const out=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],sa=above?a[2]>=h:a[2]<=h,sb=above?b[2]>=h:b[2]<=h;
  if(sa)out.push(a);if(sa!==sb){const t=(h-a[2])/(b[2]-a[2]);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),h]);}}return out;}
 // Continuous SAT: a moving (bevelled) chassis vs the actual side-face
 // section at bumper/roof height, not a nearest point sampled after the step.
 function sweep(origin,delta,B,o,lo,hi,pad){
  const b=o.b;if(b[4]>hi||b[5]<lo)return null;
  let p=o.p;if(!p){const n=8;p=[];for(let i=0;i<n;i++){const a=i*Math.PI/4;p.push([o.x+o.r*Math.cos(a),o.y+o.r*Math.sin(a)])}}
  else{if(b[4]<lo)p=zclip(p,lo,true);if(b[5]>hi)p=zclip(p,hi,false);if(p.length<2)return null;}
  const dirs=B.axes.concat(axes(p));
  let entry=-Infinity,exit=Infinity,hitN=null,depth=Infinity,insideN=null;
  for(const n of dirs){const [a,bb]=project(B.p,n),[c,d]=project(p,n),x=dot(n,origin),v=dot(n,delta);
   const min=c-bb-pad,max=d-a+pad,low=x-min,high=max-x;
   if(low<depth){depth=low;insideN=[-n[0],-n[1]]}if(high<depth){depth=high;insideN=n}
   if(Math.abs(v)<1e-9){if(x<min||x>max)return null;continue;}
   let t0=(min-x)/v,t1=(max-x)/v;if(t0>t1){const t=t0;t0=t1;t1=t;}
   if(t0>entry){entry=t0;hitN=v>0?[-n[0],-n[1]]:n;}
   exit=Math.min(exit,t1);if(entry>exit+1e-8)return null;
  }
  if(entry>1||exit<0)return null;
  if(entry<=0){if(!insideN)return null;
   // A car parked at a fence must be able to reverse away without sticking.
   if(depth<.008&&dot(delta,insideN)>=-1e-8)return null;
   return {t:0,n:insideN,dep:Math.max(0,depth),o};}
  return {t:entry,n:hitN,dep:0,o};
 }
 function projectRoad(r,p,guess){
  let d=guess,a,lat;
  for(let i=0;i<5;i++){a=ie(r.c,d);const s=Math.sin(a[3]),c=Math.cos(a[3]),dx=p[0]-a[0],dy=p[1]-a[1];lat=dx*c-dy*s;
   const f=dx*s+dy*c;if(Math.abs(f)<.00004)break;
   const k=ie(r.c,d+.5)[3]-ie(r.c,d-.5)[3];d+=clamp(f/Math.max(.33,1-lat*k),-6,6);
  }a=ie(r.c,d);lat=(p[0]-a[0])*Math.cos(a[3])-(p[1]-a[1])*Math.sin(a[3]);r.d=d;r.lat=lat;
 }
 function resolve(r,dt,road){const prev=r._barrierStart;if(!prev)return;
  if(r.d<-24){r.d=-24;if(r.vel<0)r.vel=0;} // backed out of the start gate
  const end=world(r.c,r.d,r.lat),alpha=road[3]+r.yaw,dims=dimensions[RallyStage.sedan.id]||dimensions.works;
  const az=Math.atan2(Math.sin(alpha-prev[3]),Math.cos(alpha-prev[3]));
  const z1=r.airborne&&Number.isFinite(r.airWorld)?r.airWorld+(r.airV||0)*dt-.5*9.81*dt*dt:end[2]+(r.heave||0);
  const dx=end[0]-prev[0],dy=end[1]-prev[1],extent=Math.hypot(dims[0],Math.max(dims[1],dims[2]))+.06;
  const bb=[Math.min(prev[0],end[0])-extent,Math.max(prev[0],end[0])+extent,Math.min(prev[1],end[1])-extent,Math.max(prev[1],end[1])+extent];
  const run=r._propRun,reach=extent+.22;
  // Release a rock contact only after the body exits its neighbourhood, not
  // once per triangle/tick. A return trip over the same outcrop still thumps.
  for(const g of run.touch){const b=g.b;if(prev[0]<b[0]-reach||prev[0]>b[1]+reach||prev[1]<b[2]-reach||prev[1]>b[3]+reach){
    run.touch.delete(g);const spring=run.springs.get(g);
    if(spring){spring.up=r.t;run.springs.delete(g);run.down.delete(g);}
   }}
  const candidates=new Set();bins(bb,k=>{for(const o of r.c.roadside.cells.get(k)||[]){
   const b=o.b;if(b[0]<=bb[1]&&b[1]>=bb[0]&&b[2]<=bb[3]&&b[3]>=bb[2]&&b[5]>=Math.min(prev[2],z1)-.2&&b[4]<=Math.max(prev[2],z1)+dims[3]+.2)candidates.add(o);
  }});if(!candidates.size)return;
  let p=[prev[0],prev[1]],blocked=false,biasX=0,biasY=0;
  const subdivisions=Math.max(1,Math.ceil(Math.abs(az)/.012));
  let limitN=null;
  // With the normal 120 Hz production step at most two small rotations are
  // typical; the angular skin bounds the continuous corner sweep in between.
  for(let j=0;j<subdivisions;j++){
   const a0=prev[3]+az*j/subdivisions,a1=prev[3]+az*(j+1)/subdivisions,mid=(a0+a1)*.5,B=body(mid,dims);
   const z0=prev[2]+(z1-prev[2])*j/subdivisions,ze=prev[2]+(z1-prev[2])*(j+1)/subdivisions;
   const pad=skin+extent*Math.abs(Math.sin((a1-a0)*.5));
   let move=[(dx+biasX*dt)/subdivisions,(dy+biasY*dt)/subdivisions],remain=dt/subdivisions;if(limitN){const into=dot(move,limitN);if(into<0){move[0]-=into*limitN[0];move[1]-=into*limitN[1];}}
   for(let iter=0;iter<4;iter++){
    let best=null;
    for(const o of candidates){
     if(o.prop&&(run.down.has(o.prop)||run.touch.has(o.prop)))continue;
     const h=sweep(p,move,B,o,Math.min(z0,ze)+.055,Math.max(z0,ze)+dims[3]-.03,pad);
     if(h&&(!best||h.t<best.t-1e-7||(Math.abs(h.t-best.t)<1e-7&&h.dep>best.dep)))best=h;
    }
    if(!best){p=[p[0]+move[0],p[1]+move[1]];break;}
    const n=best.n,t=best.t,g=best.o.prop;
    if(g){
     // A breakaway post or a climbable rock is NOT an infinite-mass wall.
     // Carry on from time of impact with the amended velocity, including
     // the remaining sweep: a hard wall behind the prop is still solid.
     const si=Math.sin(alpha),co=Math.cos(alpha),vx=si*r.vel+co*r.side,vy=co*r.vel-si*r.side;
     p=[p[0]+move[0]*t,p[1]+move[1]*t];remain*=1-t;
     move=[move[0]*(1-t),move[1]*(1-t)];
     const right=clamp((g.x-p[0])*co-(g.y-p[1])*si,-dims[0],dims[0]);
     const fwd=clamp((g.x-p[0])*si+(g.y-p[1])*co,-dims[2],dims[1]);
     const armX=co*right+si*fwd,armY=-si*right+co*fwd,lever=armY*n[0]-armX*n[1];
     const invI=1/(2.35*(RallyStage.sedan.inertia||1)),closing=-(vx*n[0]+vy*n[1]+(r.slip||0)*lever);
     run.touch.add(g); // ignore the other faces of this exact prop
     if(closing>.01){
      // Effective mass also represents post bending or loading the tyre
      // against an embedded rock. Never add kinetic energy or bounce the
      // car backward. An eccentric contact creates a small steering kick.
      const impulse=Math.min(g.fold?1.75:4.6,closing/(1+1250/g.mass+lever*lever*invI));
      const dvx=impulse*n[0],dvy=impulse*n[1];r.vel+=si*dvx+co*dvy;r.side+=co*dvx-si*dvy;
      r.slip+=clamp(impulse*lever*invI,-.64,.64);biasX+=dvx;biasY+=dvy;
      move[0]+=dvx*remain;move[1]+=dvy*remain;blocked=true;
      if(!g.fold&&!r.airborne)r.bumpV=Math.min(1.55,(r.bumpV||0)+impulse*.28);
      if(g.fold){run.down.add(g);const ax=vx-.45*closing*n[0],ay=vy-.45*closing*n[1],q=Math.hypot(ax,ay);
       const e={g,t:r.t,x:q>.01?ax/q:-n[0],y:q>.01?ay/q:-n[1]};run.events.push(e);if(g.spring)run.springs.set(g,e);}
      if(impulse>(g.spring?.005:.025)){event(r,g.kind,Math.min(g.fold?.30:.52,.065+.095*impulse));if(!g.fold&&impulse>2.3)al(r,impulse);}
      r.barrierTouch={kind:g.kind,normal:n,station:r.d,impulse};
     }
     continue;
    }
    p=[p[0]+move[0]*t+n[0]*(best.dep+.0008),p[1]+move[1]*t+n[1]*(best.dep+.0008)];
    blocked=true;limitN=n;
    const si=Math.sin(alpha),co=Math.cos(alpha);
    const vx=si*r.vel+co*r.side,vy=co*r.vel-si*r.side;
    let arm=[0,0],count=0;const min=project(B.p,n)[0];
    for(const v of B.p)if(dot(v,n)<min+.035){arm[0]+=v[0];arm[1]+=v[1];count++;}arm[0]/=count;arm[1]/=count;
    const lever=arm[1]*n[0]-arm[0]*n[1],invI=1/(2.35*(RallyStage.sedan.inertia||1)),vn=vx*n[0]+vy*n[1],nv=vn+(r.slip||0)*lever;
    if(nv<0){
     const net=best.o.kind==='safety-net';
     const impulse=-(1+(nv<-2&&!net?.035:0))*nv/(1+lever*lever*invI),tangent=[-n[1],n[0]];
     const drag=(net?.34:.16)*impulse,friction=clamp(-(vx*tangent[0]+vy*tangent[1]),-drag,drag);
     const X=vx+impulse*n[0]+friction*tangent[0],Y=vy+impulse*n[1]+friction*tangent[1];
     r.vel=si*X+co*Y;r.side=co*X-si*Y;r.slip=clamp(r.slip+impulse*lever*invI,-2.6,2.6);
     const oldHits=r.hits;al(r,-nv);if(r.hits>oldHits)event(r,best.o.kind,clamp(.18+.067*(-nv),.20,1));
    }
    r.barrierTouch={kind:best.o.kind,normal:n,station:r.d};const inward=Math.min(0,dot(move,n));
    remain*=1-t;move=[(move[0]-inward*n[0])*(1-t),(move[1]-inward*n[1])*(1-t)];
    if(Math.hypot(...move)<.00003)break;
   }
  }
  if(blocked){projectRoad(r,p,r.d);if(r.d<-24)r.d=-24;}
 }
 // Reuse the terrain VBO: touch only the tiny subrange of a bending post,
 // not the stage mesh each frame. The same VBO feeds all views and shadows.
 // Rewinding/seeking a replay restores the exact pristine vertex subranges.
 function propRenderer(gl,buffer,raw){
  const base=new Float32Array(raw),active=new Map(),used=new Set();let previous=null,time=-Infinity,next=0;
  function upload(g,data){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferSubData(gl.ARRAY_BUFFER,g.first*4,data);}
  const folded=u=>1.47*(1-(1-clamp(u/.10,0,1))**3);
  return frame=>{
   const run=frame.propRun,t=frame.t;if(!run&&!previous)return;
   if(run!==previous||t<time-1e-7){for(const g of used)upload(g,base.subarray(g.first,g.first+g.length));used.clear();active.clear();next=0;previous=run;}
   time=t;if(!run)return;
   while(next<run.events.length&&run.events[next].t<=t+1e-8){const e=run.events[next++];active.set(e.g,{e,angle:NaN});used.add(e.g);}
   for(const [g,pose] of active){const e=pose.e,after=t-e.up;
    // Flexible markers stay down under a stopped car. They damp back to
    // vertical only after the rear bumper has cleared; no timer popping.
    if(after>=.67){upload(g,base.subarray(g.first,g.first+g.length));active.delete(g);used.delete(g);continue;}
    const a=after>=0?folded(e.up-e.t)*Math.exp(-7.8*after)*(Math.cos(11*after)+.50*Math.sin(11*after)):folded(t-e.t);
    if(a===pose.angle)continue;pose.angle=a;const c=Math.cos(a),s=Math.sin(a);
    const out=base.slice(g.first,g.first+g.length),ox=g.x,oy=g.y,oz=g.b[4];
    for(let i=0;i<out.length;i+=12)for(const o of [0,3]){const pos=o===0,dx=out[i+o]-(pos?ox:0),dy=out[i+o+1]-(pos?oy:0),z=out[i+o+2]-(pos?oz:0),f=dx*e.x+dy*e.y,ff=f*c+z*s;
     out[i+o]+=e.x*(ff-f);out[i+o+1]+=e.y*(ff-f);out[i+o+2]=(pos?oz:0)+z*c-f*s;}
    upload(g,out);if(!g.spring&&t-e.t>=.10)active.delete(g);
   }
  };
 }
 return {prepare,begin,reset,resolve,finishTerrain,propRenderer,dimensions};
})();
/* END_WORLD_BARRIER_CONTACTS */function ie(r,e){if(r.world)return RallyWorld.point(r,e);let t=Y(e+50,0,r.road.length-1.001),n=Math.floor(t);return r.road[n].map((i,s)=>ne(i,r.road[n+1][s],t-n))}function yi(){return{t:0,d:0,lat:0,yaw:0,slip:0,vel:0,side:0,steer:0,rackTrim:0,dirtFront:0,dirtRear:0,dirtWake:0,roadWheelAngle:null,rearLock:0,handPressure:0,skid:null,brake:0,frontSpin:0,rearSpin:0,burnSpeed:0,limiting:false,landingCount:0,landingShake:0,bumpV:0,lastGroundY:null,airPitch:0,airPitchV:0,lastLandingTime:0,roll:0,pitch:0,gear:1,shift:0,dir:0,rev:1150,gas:0,hits:0,crash:0,deny:0,clock:0,reverse:0,reverseByBrake:false,launchHold:false,launchBrakeOnly:0,override:0,off:0,heave:0,grade:0,crossfall:0,rough:0,cooldown:0,recoveries:0,rested:0}}function rs(r){let e=new Map;for(let[t,n,i=.16]of r.solid||[]){let[s,a,o,l]=ie(r,t),c={x:s+Ne(l)*n,y:a-Ae(l)*n,r:i},h=Math.floor(t/6);for(let u=h-1;u<=h+1;u++)e.has(u)||e.set(u,[]),e.get(u).push(c)}return e}function as(r,e=!1){if(this.shift>0||this.done||!r)return!1;let t=this.gear+Math.sign(r);return t||(t+=Math.sign(r)),t>6||t<-1||(t===-1||this.gear===-1)&&_e(this.vel)>.58||rallyRawRPM(this.vel,t)>8900?(this.deny=.35,!1):((t===-1||this.gear===-1)&&(this.vel=0),this.gear=t,this.shift=.164,this.dir=r,this.deny=0,this.override=e?1.6:0,this.reverse=0,this.reverseByBrake=false,this.launchHold=false,this.launchBrakeOnly=0,!0)}function os(){if(this.demo||this.done)return!1;this.airWorld=null;this.airV=0;this.air=0;this.bump=0;this.airborne=false;this.airTrim=0;this.lastLanding=0;let{t:r,d:e,clock:t,hits:n,running:i,recoveries:s}=this;return Object.assign(this,yi(),{t:r,d:e,clock:t,hits:n,running:i,recoveries:s+1}),!0}function al(r,e){e>1.5&&r.cooldown<=0&&(r.hits++,r.cooldown=.26,r.crash=Y(.068*e,.18,1))}function ol(r,e,t){if(r.c.world)return RallyWorld.contact(r,e);if(r.c.roadside)return RallyBarriers.resolve(r,e,t);let[n,i,s,a,o,l]=t,c=r.cells.get(Math.floor(r.d/6))||[],h=Ae(a),u=Ne(a),f=Ae(r.yaw),d=Ne(r.yaw),p=f*r.vel+d*r.side,g=d*r.vel-f*r.side,m=r.d;function _(b,S,M,I){let w=I*(d*b-f*S),D=p*b+g*S+r.slip*w;if(r.lat+=M*b,r.d+=M*S,D>=0)return;al(r,-D);let U=-D*1.07/(1+w*w*.47);p+=U*b,g+=U*S,r.slip=Y(r.slip+U*w*.47,-2.6,2.6)}if(_e(r.lat)>l-.85)for(let b of c){let S=b.x-n,M=b.y-i,I=r.lat-(u*S-h*M),w=r.d-m-(h*S+u*M);if(_e(I)>3.1||_e(w)>3.1)continue;let D=Y(-(I*f+w*d),-1.152,1.194);I+=D*f,w+=D*d;let U=ss(I,w);U<.835+b.r&&_(I/ge(1e-5,U),w/ge(1e-5,U),.835+b.r-U,D)}let y=l+10.65;_e(r.lat)>y&&_(-vi(r.lat),0,_e(r.lat)-y,0),r.d<-24&&_(0,1,-24-r.d,0),r.vel=f*p+d*g,r.side=d*p-f*g}function ll(r,e,t){let n=vi(e),i=ge(0,_e(e)-t);return-.114*kt(i*2,1)+kt(1,i/3)*(.24*Ae(r*.23+2*n+e*.31)+.2*Ae(1.3*e+r*.58)+.09*Ne(r*1.2+e*4))+i*(.119+.142*Ae(r*.04+n*1.4)+.09*Ne(r*.078)+.064*Ae(e*.7))}function yn(r,e,t){if(r.c.world)return RallyWorld.point(r.c,r.d+e,r.lat+t)[2];let n=r.d+e,i=r.lat+t,[s,a,o,l,c,h]=ie(r.c,n);if(r.c.heightAt&&Math.abs(r.lat)>h-1.25){
 const [x,y,,angle]=ie(r.c,r.d);
 const z=r.c.heightAt(x+Math.cos(angle)*i+Math.sin(angle)*e,y-Math.sin(angle)*i+Math.cos(angle)*e);
 if(z!=null)return z;
}return o+c*i+ll(n,i,h)}function cl(r,e){if(r.c.world){r.heave=0;r.grade=0;r.rough=(r.off||0)*Math.min(1,Math.hypot(r.vel,r.side)/7)*(.008*Math.sin(r.worldDistance*2.6)+.004*Math.cos(r.worldDistance*5.3));return;}let{d:t,lat:n,yaw:i,off:s}=r,a=1-yt(-e*12),[o,l,c,h,u,f]=ie(r.c,t),d=(ie(r.c,t+1.24)[2]-ie(r.c,t-1.24)[2])/2.48,p=0,g=d,m=u;if(_e(n)>f-1.25){let _=yn(r,1.26,0),y=yn(r,-1.26,0),b=yn(r,0,-.85),S=yn(r,0,.85);p=.25*(_+y+b+S)-c-u*n,g=Y((_-y)/2.52,-.31,.31),m=Y((S-b)/1.7,-.34,.34)}r.heave=ne(r.heave,p,a),r.grade=ne(r.grade,g*Ne(i)+m*Ae(i)-d,a),r.crossfall=ne(r.crossfall,m*Ne(i)-g*Ae(i)-u,a),r.rough=s*kt(1,ss(r.vel,r.side)/7)*(.009*Ae(t*2.6+n*4)+.006*Ne(t*5.3-n*3.2))}// Mass-normalized two-axle model. Distances are metres, speeds m/s, yaw rad/s.
// This remains active through the catch rather than switching off on keyup.
// Progressive hydraulic lever force: fine initial take-up, usable mid-range,
// then enough pressure for a deliberate full rear lock on the firmest road.
function rallyLeverTorque(p){return 4.4*p+1.2*Math.sin(Math.PI*p)+6.2*p**5}
// Legacy Fir has no stage metadata; its actual route is the wet forest.
// Keep its existing lateral, accelerator and rear-only lever tuning.
function rallyBrakeLongGrip(course,pedal){return (course.stage?.typ||"fir")==="fir"?1-.17*Y((pedal-.04)/.48,0,1):1}
// Player setup: signed integer notches, centered on the exact release tune.
function rallyHandlingLevel(x){return typeof x==="number"&&Number.isFinite(x)?Y(Math.round(x),-2,2):0}
function rallySteeringDemand(input,level){
 return input===0||level===0?input:Math.sign(input)*Math.pow(Math.abs(input),Math.exp(-.265*level));
}
function rallySkidStep(car,dt,S,cmd){
 const {steer,drive,pedal,pressure,grip,rough,grade,resist,assist=true,balance=0,powerTurn=0}=cmd;
 const state=car.skid,af=1.17,ar=1.38,wb=af+ar,iz=1.98*RallyStage.sedan.inertia;
 // Ordinary lift/trail braking uses a rear-stable tyre setup. Retain the
 // locked-rear force response while a real handbrake slide is caught.
 const roadBalance=(1-(state.drift||0))*Y((Math.abs(S)-12)/10,0,1);
 const substeps=Math.max(1,Math.ceil(dt*600-1e-8)),h=dt/substeps;
 let u=S,v=car.side,rate=car.slip,omega=state.wheel,omegaF=state.frontWheel??S,dyaw=0;
 const sw=Math.sin(steer),cw=Math.cos(steer),mu=1.38*grip*(1-.39*rough);
 // Steering demand consumes the outside-front tyre's reserve under load.
 // Leave straight-line brake balance and the rolling / locked hub state intact.
 const lateralDemand=Y(Math.abs(Math.tan(steer))*S*S/(wb*9.81*Math.max(.45,grip)),0,1);
 const trailLoad=Y(pedal*1.65,0,1)*lateralDemand;
 // V46: as the driver requests steering in a service-brake turn,
 // preserve lateral reserve rather than using the straight-stop tune.
 // Service assist is separate from hydraulic lever and direct mode.
 const turnBrake=assist?trailLoad*(1-Y(pressure/.09,0,1))*(1-Y((state.drift||0)/.16,0,1))*Y((Math.abs(S)-7)/7,0,1)*(1-Y((Math.abs(Math.atan2(car.side,Math.max(2,S)))-.055)/.060,0,1)):0;
 const leverLoad=pressure*lateralDemand*Y((Math.abs(S)-9)/7,0,1);
 // The legacy Fir course intentionally has no stage metadata, but is a
 // rain-soaked tarmac stage. Narrow only the service-brake longitudinal
 // grip ellipse on that wet surface; keep its established lateral,
 // acceleration and rear-only handbrake tuning untouched.
 const brakeLongGrip=rallyBrakeLongGrip(car.c,pedal);
 for(let k=0;k<substeps;k++){
  // Supply crisp front bite while the car is tracking. As the body begins to slide,
  // trade that bite for rear reserve progressively instead of sacrificing turn-in everywhere.
  const bite=1-Y((Math.abs(Math.atan2(v,Math.max(2,u)))-.013)/.05,0,1);
  // Longitudinal weight transfer from actual acceleration and ride height;
  // lower tarmac suspension gives a slightly smaller moment arm.
  const tarmac=car.c.stage?.typ==="ger"||car.c.stage?.typ==="alp"&&grip>.72||car.c.stage?.typ==="por"&&grip>.88;
  const cgHeight=tarmac?.35:.38;
  const frontShare=Y(ar/wb-cgHeight/wb*state.accel/9.81,.32,.79);
  // Tune front/rear lateral reserve and cornering stiffness only as the
  // tyres work sideways. A straight stop retains the original capacities.
  const axleTune=balance*Y((Math.abs(steer)*Math.abs(u)+Math.abs(v)+1.2*Math.abs(rate))/2.6,0,1);
  const cf=9.81*(.945+(-.021+.111*bite)*roadBalance+.045*pressure)*(1-.095*trailLoad-.16*leverLoad)*mu*frontShare*(1+.13*axleTune),cr=9.81*(1.08+.23*roadBalance*(1-powerTurn-.15*turnBrake)-.05*powerTurn)*mu*(1-frontShare)*(1-.13*axleTune);
  const stiffnessF=(9.2+2.7*bite*roadBalance)*(1+.16*axleTune);
  const frontV=v+af*rate,rearV=v-ar*rate;
  const longF=cw*u+sw*frontV,sideF=cw*frontV-sw*u;
  // V46: rear-biased differential under meaningful power while cornering.
  // Braking, coasting and a real handbrake retain the existing drivetrain.
  // Longitudinal demand consumes the same rear friction budget as lateral
  // force; no additional yaw moment or sideways velocity is injected.
  const rearOverSpin=Math.max(0,(omega-u)/Math.max(3.8,Math.abs(u)));
  const torqueTransfer=.36*powerTurn*(1-.62*Y((rearOverSpin-.15)/.38,0,1));
  const frontDrive=drive*(.54+.46*pressure-torqueTransfer*(1-pressure)),rearDrive=drive*(.46+torqueTransfer)*(1-pressure);
  // Brake hydraulics deliver pedal torque, not surface-scaled chassis force.
  // The optional player-friendly threshold assist modulates service torque
  // to preserve rolling contact at high demand. Direct brake pressure can
  // still lock wheels, and lever torque always bypasses service assistance.
  const alpha=Math.atan2(sideF,Math.max(2.3,Math.abs(longF)));
  const corner=Math.tanh(stiffnessF*alpha);
  const stability=Y((Math.abs(u)-12)/16,0,1)*Y(pedal*1.5,0,1)*(1-pressure);
  const setupBias=car.c.stage?.typ==="alp"||car.c.stage?.typ==="ger"?.67:.65;
  const frontBias=assist?Y(.62+.10*Y((frontShare-.54)/.23,0,1),.62,.72):setupBias;
  // V44: a full digital foot-brake press previously locked the front
  // tyres for most of a stop even with Brake assist enabled. Keep the
  // unassisted and hydraulic lever mechanics, but use progressive
  // threshold modulation on the player-friendly service brake.
  const threshold=assist?(1-Y(pressure/.09,0,1))*(1-Y((state.drift||0)/.16,0,1)):0;
  const service=pedal*(13.0+4.0*pedal*threshold);
  const rawF=service*frontBias,rawR=service*(1-frontBias);
  const frontLimit=cf*brakeLongGrip*Math.sqrt(.92-(.54-.32*stability)*corner*corner);
  const rearLimit=cr*brakeLongGrip*(.90-.14*stability-.12*trailLoad-.23*Math.abs(Math.tanh(8*rearV/Math.max(3.8,Math.abs(u)))));
  const excess=Y((pedal-.86)/.14,0,1)**1.7;
  let frontBrake=assist?Math.min(rawF,frontLimit)+Math.max(0,rawF-frontLimit)*(.33*excess):rawF;
  let rearBrake=assist?Math.min(rawR,rearLimit)+Math.max(0,rawR-rearLimit)*(.065*excess):rawR;
  if(threshold>0&&pedal>0){
   // Request a usable slip ratio from each axle, balancing the available
   // combined braking/cornering forces rather than applying fixed torque
   // to the already loaded front. Preserve lateral reserve under steering.
   const rearCorner=Math.tanh(8*rearV/Math.max(3.8,Math.abs(u)));
   const capF=cf*brakeLongGrip*Math.sqrt(.97-(.48+.27*turnBrake)*corner*corner);
   const capR=cr*brakeLongGrip*Math.sqrt(.94-.56*rearCorner*rearCorner)*(1-.07*trailLoad);
   const sum=Math.max(.0001,capF+capR);
   const demanded=Math.min(1,service/sum);
   const slipNowF=(Math.abs(longF)-Math.abs(omegaF))/Math.max(3.8,Math.abs(longF));
   const slipNowR=(Math.abs(u)-Math.abs(omega))/Math.max(3.8,Math.abs(u));
   const targetF=.183-(.055+.028*turnBrake)*Math.abs(corner),targetR=.177-.040*Math.abs(rearCorner);
   const releaseF=Y((slipNowF-targetF)/.085,0,1);
   const releaseR=Y((slipNowR-targetR)/.085,0,1);
   const demandF=capF*demanded*(1-.86*releaseF);
   const demandR=capR*demanded*(1-.86*releaseR);
   frontBrake=ne(frontBrake,demandF,threshold);
   rearBrake=ne(rearBrake,demandR,threshold);
  }
  state.absDuty=assist&&pedal>0?Y(1-(frontBrake+rearBrake)/service,0,1):0;
  state.brakeAssist=assist;
  // Both axles carry a wheel angular state. Combined slip controls both
  // forces; a locked front wheel loses steering authority, since the force
  // tends to oppose contact-patch motion rather than the wheel's heading.
  const denF=Math.max(3.8,Math.abs(longF),.55*Math.abs(omegaF));
  const sxF=9.4*(omegaF-longF)/denF,syF=-stiffnessF*sideF/denF;
  const demandF=Math.hypot(sxF,syF),slidingF=Y((demandF-.95)/4.7,0,1);
  const fscale=cf*(1-.18*slidingF)*Math.tanh(demandF)/Math.max(demandF,.0001);
  // Rolling tyre lateral force retains the familiar, calibrated steering
  // response. As longitudinal slip rises beyond the usable range, blend to
  // an isotropic sliding patch and remove excess cornering authority.
  const slipF=Math.abs(omegaF-longF)/denF,lockedF=Y((slipF-.20)/.55,0,1);
  const rollingFX=cf*Math.tanh(sxF)*(1-.18*Y((Math.abs(sxF)-.95)/4.7,0,1));
  const yfCap=Math.sqrt(Math.max(0,cf*cf-rollingFX*rollingFX));
  const frontFade=1-.31*Y((Math.abs(alpha)-.12)/.48,0,1);
  const fxF=brakeLongGrip*ne(rollingFX,sxF*fscale,lockedF),fyF=ne(-yfCap*frontFade*corner,syF*fscale,lockedF);
  const wheelFreeF=omegaF+h*48*(frontDrive-fxF);
  omegaF=Math.sign(wheelFreeF)*Math.max(0,Math.abs(wheelFreeF)-h*48*frontBrake);
  const axleFX=cw*fxF-sw*fyF,axleFY=sw*fxF+cw*fyF;
  // Rear tyre force uses the same combined-slip ceiling. The hydraulic
  // lever is graded, acts on the rear hubs only and disconnects drive there.
  const den=Math.max(3.8,Math.abs(u),.55*Math.abs(omega));
  const sx=9.4*(omega-u)/den,sy=-(10.8+2.2*roadBalance+2.6*trailLoad-.45*turnBrake)*(1-.18*axleTune)*(1-.28*powerTurn)*rearV/den,demand=Math.hypot(sx,sy);
  const sliding=Y((demand-.95)/4.7,0,1);
  const scale=cr*(1-.15*sliding)*Math.tanh(demand)/Math.max(demand,.0001);
  const fxR=brakeLongGrip*sx*scale,fyR=sy*scale;
  const wheelFree=omega+h*56*(rearDrive-fxR);
  const brakeImpulse=h*56*(rallyLeverTorque(pressure)+rearBrake);
  omega=Math.sign(wheelFree)*Math.max(0,Math.abs(wheelFree)-brakeImpulse);
  // Normalized contact/torque telemetry is also used by the driving
  // regression tests: neither combined contact vector may exceed its budget.
  state.frontContact=longF;state.rearContact=u;state.frontForce=fxF;state.rearForce=fxR;
  state.frontLateral=fyF;state.rearLateral=fyR;state.frontCapacity=cf;state.rearCapacity=cr;state.longGripScale=brakeLongGrip;
  state.frontBrakeTorque=frontBrake;state.rearBrakeTorque=rearBrake;state.handBrakeTorque=rallyLeverTorque(pressure);
  const groundSpeed=Math.max(.01,Math.hypot(u,v));
  const resistance=Math.min(Math.max(0,resist),groundSpeed/Math.max(.001,h));
  // Finite stability assist after the driver countersteers a fast handbrake
  // slide. It needs rear wheel contact/roll, decays on release, and costs
  // ground speed. A neutral wheel by itself never initiates the correction.
  let catchBrake=0,arrest=0;
  if(assist&&state.entrySpeed>12.5){
   const beta=Math.atan2(-v,Math.max(2,u));
   const catchInput=Y(-Math.sign(beta)*car.steer/.42,0,1)*Y(-Math.sign(beta)*steer/.24,0,1)*Y((Math.abs(beta)-.12)/.28,0,1);
   const rolling=Y((1-Math.abs(omega-u)/Math.max(2,Math.abs(u))-.25)/.65,0,1);
   const target=Math.max(state.drift||0,Y((Math.abs(beta)-.05)/.18,0,1))*catchInput*Y((state.entrySpeed-12.5)/5,0,1);
   state.catch=ne(state.catch||0,target,1-yt(-h*(target>(state.catch||0)?16:2.1)));
   const arm=RallyStage.sedan.track||.785;
   catchBrake=Y(Math.sign(beta)*(rate+2.6*beta)*3.8*iz/arm,0,.68*9.81*mu)*state.catch*rolling*(1-pressure);
   arrest=Math.sign(beta)*catchBrake*arm/iz;
  }else if(!assist)state.catch=0;
  const ax=axleFX+fxR-(resistance+catchBrake)*u/groundSpeed-grade;
  const ay=axleFY+fyR-(resistance+catchBrake)*v/groundSpeed;
  const nextRate=rate+h*((af*axleFY-ar*fyR)/iz-arrest);
  const angle=h*(rate+nextRate)*.5,co=Math.cos(angle),si=Math.sin(angle);
  // Integrate forces, then express the SAME inertial velocity in the rotated
  // frame. Rotating lateral but not forward momentum manufactured speed in V21.
  const fu=u+h*ax,fv=v+h*ay;u=fu*co+fv*si;v=fv*co-fu*si;
  dyaw+=angle;rate=nextRate;
  state.accel+=(ax-state.accel)*(1-Math.exp(-h*12));
  state.frontLoad=frontShare;
 }
 state.wheel=omega;state.frontWheel=omegaF;state.frontContact=cw*u+sw*(v+af*rate);state.rearContact=u;
 car.rearLock=Y(1-Math.abs(omega)/Math.max(.01,Math.abs(u)),0,1);
 const speed=Math.hypot(u,v),scaleMax=Math.min(1,(200/3.6)/Math.max(speed,.01));
 car.vel=u*scaleMax;car.side=v*scaleMax;car.slip=rate;
 return dyaw;
}
function ls(r,e){let{gas:t=0,brake:n=0,turn:i=0,slide:s=0,auto:a=!0,back:o=0,brakeAssist:assist=true}=e;t=Y(t,0,1),n=Y(n,0,1),i=Y(i,-1,1),s=Y(s,0,1),this.cooldown=ge(0,this.cooldown-r),this.override=ge(0,this.override-r);let stageTyre=this.c.stage?RallyStage.surface(this.c.stage,this.d):null,grip=(stageTyre?.grip??1)*RallyStage.sedan.adhesion,contact=this.airborne?0:1;let l=ie(this.c,this.d),c=_e(this.vel);
 // Sensitivity changes input shape and approach speed, not the tyre setup.
 // Keep full low-speed steering lock and explicit neutral at every setting.
 const sensitivity=rallyHandlingLevel(e.steeringSensitivity),balance=.5*rallyHandlingLevel(e.handlingBalance);
 const response=Math.exp(.18*sensitivity);
 i=rallySteeringDemand(i,sensitivity);
 this.rackTrim=0;
 // A brake-first automatic launch must not get trapped in pedal-selected R.
 // Preserve deliberate manual/back-button reverse and never snap a moving car.
 const brakeHeld=!this.airborne&&s<.1&&o<.06&&n>.12;
 const launchRequest=brakeHeld&&t>.12;
 const atRest=Math.hypot(this.vel,this.side)<.35;
 // A short throttle blip gap while staged is still a parked brake hold.
 // A sustained brake-only request must nevertheless be allowed to reverse.
 // Releasing/reapplying the brake immediately restores the normal delay.
 if(!brakeHeld||!atRest||this.gear<=0)this.launchHold=false;
 const directionRest=Math.hypot(this.vel,this.side)<.27;
 const autoBrakeOnly=a&&brakeHeld&&t<=.05;
 this.launchBrakeOnly=this.launchHold&&autoBrakeOnly&&directionRest?(this.launchBrakeOnly||0)+r:0;
 if(this.launchHold&&this.launchBrakeOnly>=1.35){
  this.launchHold=false;this.launchBrakeOnly=0;this.reverse=.34;
 }
 const reverseLaunch=a&&this.gear<0&&this.reverseByBrake&&launchRequest;
 if(reverseLaunch&&atRest){
  this.gear=1;this.shift=0;this.dir=0;this.reverse=this.override=0;this.reverseByBrake=false;this.launchBrakeOnly=0;
 }
 // A staged launch holds the front axle. Never anchor a moving or airborne car.
 const staged=brakeHeld&&(launchRequest||this.launchHold)&&this.gear>0&&!this.shift&&atRest;
 if(staged){
  this.launchHold=true;
  this.vel=this.side=this.slip=this.rearLock=this.reverse=this.handPressure=0;
  this.skid=null;this.gas=t;this.brake=n;
  this.steer=ne(this.steer,i*1.43,1-yt(-8*r*response));
  this.roadWheelAngle=this.steer*.465/1.43;
  this.burnSpeed=ne(this.burnSpeed,t*rl[this.gear]*.30,1-yt(-6*r));
  this.pitch=ne(this.pitch,-.009*t,1-yt(-7*r));
  this.roll*=yt(-7*r);
  if(this.running)this.clock+=r;
  cl(this,r);RallyStage.suspension(this,r);return;
 }
 this.burnSpeed=0;
 // Hydraulic pressure measures the lever; rearLock measures the spinning wheel.
 const prevPressure=this.handPressure||0;
 this.handPressure=ne(prevPressure,s,1-yt(-r*(s>prevPressure?24:44)));
 if(this.handPressure<.0008)this.handPressure=0;
 // A deliberate throttle increase mid-corner enters the same real axle
 // solver used for trail-braking, rather than the old drive-blind yaw target.
 const powerBeta=Math.atan2(-this.side,Math.max(2,this.vel));
 const powerCatch=Y(-i*this.slip*3.2,0,1);
 const powerRequest=this.gear>0&&n<.06&&this.handPressure<.025&&!this.airborne?
   Y((t-.32)/.60,0,1)*Y((Math.abs(i)-.25)/.55,0,1)*Y((this.vel-5.5)/6.5,0,1)
   *(1-.78*powerCatch)*(1-.52*Y((Math.abs(powerBeta)-.15)/.25,0,1)):0;
 if(!this.skid && this.vel>2 && (powerRequest>.12 || this.handPressure>.015 || (n>.04 || (this.vel>7 && Math.abs(i)>.27 && this.gas>.55 && t<.14))))
  this.skid={wheel:this.vel,frontWheel:this.vel,accel:-this.pitch/.0028,settle:0};
 let h=this.off=this.c.world?this.off:Y((_e(this.lat)-l[5]+.82)/1.52,0,1);
 const backRequest=o>.06||autoBrakeOnly;
 const forwardRequest=a&&t>.12&&n<.08&&o<=.06;
 // Direction changes require a genuinely slow, grounded chassis, not a
 // centred steering wheel. Steering during reverse is normal driving.
 if(backRequest&&this.gear>0){
  n=ge(n,o);t=0;
  this.reverse=!this.airborne&&directionRest&&s<.1?this.reverse+r:0;
  if(this.reverse>=(o>.06?.04:.34)&&this.shift===0){
   this.gear=1;
   if(this.change(-1))this.reverseByBrake=a&&o<=.06;
  }
 }else this.reverse=0;
 if(forwardRequest&&this.gear<0&&!this.airborne&&directionRest&&this.shift===0)this.change(1);
 if(this.gear<0){
  if(a){if(reverseLaunch)t=0;else [t,n]=[ge(n,o),t];}
  else if(o>.06){t=o;n=0;}
 }else if(a&&!this.airborne&&this.shift===0&&(this.override===0||this.rev>8650)){
  if(this.gear<6&&n<.1&&rallyRawRPM(c,this.gear)>8500)this.change(1);
  else if(this.gear>1&&rallyRawRPM(c,this.gear-1)<(n>.2?8200:6790)&&(n>.2||Mt(c,this.gear)<4930))this.change(-1);
 }
 if(t>.01||c>.22)this.running=true;if(this.running)this.clock+=r;
 this.gas=t;this.brake=n;if(this.airborne){
 // A free wheel can be braked in flight, but even a locked wheel may
 // apply NO chassis force or torque until the next ground contact.
 if(!this.skid&&(n>.04||this.handPressure>.015))
  this.skid={wheel:this.vel,frontWheel:this.vel,accel:0,settle:0};
 if(this.skid){
  let free=this.skid.wheel,freeF=this.skid.frontWheel??this.vel;
  this.skid.wheel=Math.sign(free)*Math.max(0,Math.abs(free)-r*56*(rallyLeverTorque(this.handPressure)+n*4));
  this.skid.frontWheel=Math.sign(freeF)*Math.max(0,Math.abs(freeF)-r*48*n*8.2);
  this.rearLock=Y(1-Math.abs(this.skid.wheel)/Math.max(.01,c),0,1);
 }
 // No tyres in contact: driver inputs cannot accelerate, brake or turn the chassis.
 // Aero drag acts on the velocity vector; preserve world momentum as the body yaws.
 this.steer=ne(this.steer,i*1.43,1-yt(-(i===0?7.8:5.6)*r*response));
 let delta=this.slip*r,drag=yt(-r*(.012+.0012*c)),oldVel=this.vel,oldSide=this.side;
 this.slip*=yt(-r*.35);this.yaw+=delta;
 this.vel=(oldVel*Ne(delta)+oldSide*Ae(delta))*drag;this.side=(oldSide*Ne(delta)-oldVel*Ae(delta))*drag;
 const m=ie(this.c,this.d+1.25),prev=ie(this.c,this.d-1.25),curve=(m[3]-prev[3])*.4,q=Ae(this.yaw),co=Ne(this.yaw);
 this.lat+=(q*this.vel+co*this.side)*r;this.d+=(co*this.vel-q*this.side)*r/ge(.48,1-this.lat*curve);
 let road=ie(this.c,this.d);this.yaw-=road[3]-l[3];ol(this,r,road);this.yaw+=road[3]-ie(this.c,this.d)[3];
 this.pitch=ne(this.pitch,0,1-yt(-r*1.1));this.roll=ne(this.roll,0,1-yt(-r*.7));cl(this,r);RallyStage.suspension(this,r);
 if(this.d>=this.c.length){this.done=true;this.vel=0;this.side=0;this.d=this.c.length}return;
}
let d=this.gear<0,p=(this.rev>=8820?0:t)*(this.shift>.044?.19:1)*(d?-6.8:10.7*RallyStage.sedan.power/(1+.16*(this.gear-1)))*Y(1-(this.rev-(this.gear<0?7920:8560))/425,0,1)*(1-.25*h)*(this.c.stage?Math.pow(grip,.62)*contact:1);
 const resistance=.21+c*c*(.00219-.00052*Y((c*3.6-100)/100,0,1))+(1-grip)*(.22+c*.009)+h*(.81+c*.3)+(1-t)*.56;
 const m=ie(this.c,this.d+1.25),_=ie(this.c,this.d-1.25),y=(m[2]-_[2])*.4+this.grade,grade=7.6*y*kt(c,1),S=this.vel;
 // Travel through the steering range progressively at speed. Preserve full
 // low-speed manoeuvrability and genuine opposite lock after a lever pull.
 const fast=Y((c-12)/10,0,1);
 let drift=0;
 if(this.skid){
  const prev=this.skid.drift||0;
  if(this.handPressure>.025){this.skid.wasLever=true;this.skid.entrySpeed=Math.max(this.skid.entrySpeed||0,c);this.skid.leverReleasedFor=0;}
  else if(this.skid.entrySpeed>0){
   this.skid.leverReleasedFor=(this.skid.leverReleasedFor||0)+r;
   const settled=Math.abs(this.side)<Math.max(.10,c*.045)&&this.rearLock<.12;
   if(this.skid.leverReleasedFor>(settled?.65:2.65)){this.skid.entrySpeed=0;this.skid.catch=0;}
  }
  // Partial lever pulls must not select the full drift tune. Rear stability
  // recovers as hub slip drops; an existing body angle alone cannot latch it.
  drift=Math.max(Y((this.handPressure-.025)/.975,0,1),
    prev*yt(-r*(this.rearLock>.30?1.5:5)));
  this.skid.drift=drift;
 }
 const road=1-drift,I=.465*RallyStage.sedan.steering/(1+c*c*.0047);
 const input=i;
 // Soften a sudden full-key/stick jab without taking away sustained steer.
 const jab=Y((Math.abs(input-this.steer/1.43)-.42)/.46,0,1);
 const baseRate=i===0?7.8:5.6-3.4*jab*fast*road*Y((Math.abs(i)-.78)/.22,0,1);
 const steerRate=this.skid && i*this.slip<0?ne(22,24,drift):baseRate+3.1*drift*this.handPressure*(1-Y((c-9)/7,0,1));
 this.steer=ne(this.steer,input*1.43,1-yt(-steerRate*r*response));
 let w=this.steer/1.43*I,yawStep;
 if(this.skid){
  const pressure=this.handPressure,angle=Math.abs(Math.atan2(this.side,Math.max(2,c)));
  // Give deliberate countersteering usable lock. No input adds a yaw command;
  // the chassis rotates only from forces at the front and rear contact points.
  const opposite=Y(-this.steer*this.slip*4,0,1);
  // At speed a lever pull does not magically increase same-direction
  // steering lock as the body rotates. Preserve low-speed manoeuvrability
  // and the genuine opposite lock below for catching the slide.
  const speedBlend=Y((c-9)/7,0,1);
  const lock=ne(I,.46,Y(drift*Math.max(.205*pressure,angle*1.2)*(1-speedBlend),0,1));
  // Keep drift counter-lock for a lever pull or a genuine large sideslip.
  const travel=ne(lock,.69,Math.max(drift,.32*Y((angle-.16)/.35,0,1))*opposite*Y(.6+angle*1.7,0,1));
  const asked=this.steer/1.43*travel;let target=asked;
  // Wheel self-alignment on unwind: positive caster trails the actual
  // front contact velocity. It never injects a chassis yaw-rate correction.
  // A deliberate steer input overrides it; direct (assist-off) keeps a
  // light mechanical self-centering response with the same physical limits.
  if(this.skid.entrySpeed>0 && pressure<.55){
   const neutral=1-Y(Math.abs(input)/.42,0,1);
   const motion=Math.atan2(this.side+1.17*this.slip,Math.max(3.8,c));
   const gain=(assist?.82:.42)*Y((this.skid.entrySpeed-11.5)/4.5,0,1)*neutral*(1-Y(pressure/.55,0,1))*Y((c-3)/5,0,1);
   target=ne(target,Y(motion,-.36,.36),gain*Y((angle-.012)/.13,0,1));
  }
  const last=this.roadWheelAngle??w;
  w=last+Y(target-last,-4.8*r*response,4.8*r*response);
  // Use the very same rack position for the cockpit rim and gloves. Replay
  // records the small correction; the original filtered input stays untouched.
  if(this.skid.entrySpeed>0)this.rackTrim=Y(1.43*w/travel,-1.43,1.43)-this.steer;
  const targetPower=powerRequest*(1-Y((this.skid.drift||0)/.1,0,1));
  this.skid.powerTurn=ne(this.skid.powerTurn||0,targetPower,1-yt(-r*(targetPower>(this.skid.powerTurn||0)?9:18)));
  const powerTurn=this.skid.powerTurn*(1-Y(n/.06,0,1))*(1-Y(pressure/.025,0,1));
  yawStep=rallySkidStep(this,r,S,{steer:w,drive:p,pedal:n,pressure,grip,rough:h,grade,resist:resistance,assist,balance,powerTurn});
  this.pitch=ne(this.pitch,Y(-this.skid.accel*.0028,-.025,.053),1-yt(-6*r));
  const speed=Math.hypot(this.vel,this.side),beta=Math.abs(Math.atan2(this.side,Math.max(.01,this.vel)));
  const setup=balance*Y((c-2)/12,0,1),steadyLimit=15.8*grip/ge(2,c)*(1+.10*setup);
  const ordinaryRate=Y(this.vel*Math.tan(w)/2.45/(1-.20*setup),-steadyLimit,steadyLimit);
  const wheelRolling=Math.abs(this.skid.frontWheel-this.skid.frontContact)<Math.max(.65,c*.10)&&Math.abs(this.skid.wheel-this.vel)<Math.max(.65,c*.10);
  if(n<.03 && pressure<.01 && wheelRolling && beta<.071 && Math.abs(this.slip-ordinaryRate)<.26)this.skid.settle+=r;
  else this.skid.settle=0;
  // Handbrake recovery may finish while turning. V52 required the wheel
  // to be nearly centered even when both hubs had already recovered, so
  // the car could remain in transient skid steering for the entire exit.
  // Return to ordinary cornering only at genuinely matched physical state;
  // continue the axle solver under braking, wheelspin or active power turn.
  const ordinarySide=-(.019+.12*(1-grip)+.072*h)*ordinaryRate*this.vel*(1+.42*setup);
  const matchedExit=this.skid.wasLever&&beta<.045&&Math.abs(this.slip-ordinaryRate)<.245
       &&Math.abs(this.side-ordinarySide)<Math.max(.25,c*.036)
       &&powerRequest<.10&&(this.skid.powerTurn||0)<.10&&(this.skid.catch||0)<.035;
  if((this.skid.settle>.24 && (Math.abs(this.steer)<.24 && beta<.025||matchedExit)) || speed<1.55){this.skid=null;this.rearLock=0;}
 }else{
  // Preserve the full steady-state lateral budget for sustained bends and jump approaches.
  const g=resistance+n*13.8*grip*contact*rallyBrakeLongGrip(this.c,n)+s*4.8*grip*contact*(1-.7*n),b=this.vel+r*(p-grade);
  this.vel=vi(b)*ge(0,_e(b)-r*g);
  d?this.vel=ge(-9.5,this.vel):this.vel=kt(this.vel,200/3.6);
  const M=(this.vel-S)/ge(.001,r);
  this.pitch=ne(this.pitch,Y(-M*.0028,-.025,.053),1-yt(-6*r));
  // The non-skidding branch estimates steady-state cornering; the skid
  // branch above resolves individual axle forces. Both honor the same
  // understeer gradient without inventing lateral velocity at zero steer.
  const setup=balance*Y((c-2)/12,0,1);
  const D=this.vel*Math.tan(w)/2.45/(1-.20*setup),U=(15.8-h*7)*grip/ge(2,c)*(1+.10*setup);
  this.slip=ne(this.slip,Y(D,-U,U),1-yt(-(9-h*2.6)*r*(.50+.50*grip)*contact));
  this.side=ne(this.side,-(.019+.12*(1-grip)+.072*h)*this.slip*this.vel*(1+.42*setup),1-yt(-r*(12.5-6.3*h)*grip));
  this.rearLock=s>.98&&c<.1?1:0;
  yawStep=this.slip*r;
 }
 this.roadWheelAngle=w;
this.yaw+=yawStep;let q=Ae(this.yaw),$=Ne(this.yaw),k=(m[3]-_[3])*.4;this.lat+=(q*this.vel+$*this.side)*r,this.d+=($*this.vel-q*this.side)*r/ge(.48,1-this.lat*k);let ce=ie(this.c,this.d);this.yaw-=ce[3]-l[3],ol(this,r,ce),this.yaw+=ce[3]-ie(this.c,this.d)[3],this.roll=ne(this.roll,-this.slip*this.vel*.003,1-yt(-r*6)),cl(this,r),RallyStage.suspension(this,r),this.c.stage&&(this.rough+=stageTyre.rough*kt(1,c/15)*(.0028*Ae((this.worldDistance??this.d)*2.89)+.002*Ne((this.worldDistance??this.d)*4.12))),this.d>=this.c.length&&(this.done=!0,this.vel=0,this.side=0,this.d=this.c.length)}// A full six-face environment, captured in chassis-local axes at the animated helmet.
var Vt=.06,hl=new O().makePerspective(-Vt*1.06,Vt*1.06,Vt*1.06,-Vt*1.06,Vt,110),
ul=[0,1,2,3].map(i=>new O().makeRotationZ(-i*Math.PI/2).multiply(new O().makeRotationX(Math.PI/2)));
ul.push(new O().makeRotationX(Math.PI),new O());
function cs(r,e,t,n,i){
 // Sample the captured stage in stable WORLD directions, not the car orientation
 // of whichever frame last updated a face. Cabin directions remain body-local.
 let body=new O().fromArray(r.chassis),a=[],localRays=[];
 const origin=r.parts?.[2]?[r.parts[2][12],r.parts[2][13],r.parts[2][14]]:[-.518,.395,.004],worldOrigin=new C(...origin).applyMatrix4(body);
 for(let face of ul){
  localRays.push(hl.clone().multiply(face.clone().setPosition(...origin).invert()).elements);
  a.push(hl.clone().multiply(face.clone().setPosition(worldOrigin).invert()).elements);
 }
 let o=t+Math.cos(n)*7.4,[l,c,h,u,f]=ie(e,o),d=(ie(e,o+4)[2]-ie(e,o-4)[2])*.125,p=new C(-Math.cos(u)*f-Math.sin(u)*d,Math.sin(u)*f-Math.cos(u)*d,1).normalize(),g=p.dot(new C(l,c,h)),m=p.x,_=p.y,y=p.z,b=new O().set(1-2*m*m,-2*m*_,-2*m*y,2*g*m,-2*_*m,1-2*_*_,-2*_*y,2*g*_,-2*y*m,-2*y*_,1-2*y*y,2*g*y,0,0,0,1),S=new O().makeScale(.82,.75,1).multiply(new O().fromArray(r.world)).multiply(b);return{rays:a,localProbeRays:localRays,probeOrigin:origin,probeWorldOrigin:worldOrigin.toArray(),mirror:S.elements,plane:[m,_,y,g]}}// Authored central pantograph wiper: the existing solid, pivoted arm and
// telescopic link stay on their real mounts. Angles are measured from +V in
// the windshield plane; the camera and particle/shader paths share this sweep.
const rallyWiperPark=-1.600,rallyWiperFar=1.547,rallyWiperPeriod=1.78;
const rallyWiperRubberInner=.106,rallyWiperRubberOuter=.619;
function rallyWiperSmoothMin(a,b,k){
 const h=Math.max(k-Math.abs(a-b),0)/k;
 return Math.min(a,b)-.25*k*h*h;
}
function rallyWiperExtension(a){
 const sn=Math.sin(a),cs=Math.cos(a);
 // Leave a few centimetres around the tapered A pillars/header. The radius
 // changes smoothly as the REAL sliding blade traverses the arched glass.
 // At maximum extension, its sleeve still overlaps the fixed arm.
 const header=(.695-.115*sn*sn)/Math.max(.001,cs);
 const pillar=(sn<0?.755:.636)/Math.max(.001,Math.abs(sn));
 return rallyWiperSmoothMin(rallyWiperSmoothMin(header,pillar,.035),.804,.026)-.626;
}
function nt(r){
 const phase=r*(2*Math.PI/rallyWiperPeriod);
 const travel=(rallyWiperFar-rallyWiperPark)*.5;
 const angle=rallyWiperPark+travel*(1-Math.cos(phase));
 return {angle,extension:rallyWiperExtension(angle),rate:travel*Math.sin(phase)*(2*Math.PI/rallyWiperPeriod)};
}
function rallyWiperRest(){return {angle:rallyWiperPark,extension:rallyWiperExtension(rallyWiperPark),rate:0}}
// Same contact envelope as the rubber geometry; check at the bead's actual
// angular location, not the averaged extension of two blade positions.
function rallyWiperContacts(d,a,r,previous,current){
 if(d<.065)return false;
 const pad=(.004+r)/d;
 if(a<Math.min(previous.angle,current.angle)-pad||a>Math.max(previous.angle,current.angle)+pad)return false;
 const ext=rallyWiperExtension(a);
 return d>=rallyWiperRubberInner+ext-r&&d<=rallyWiperRubberOuter+ext+r;
}
var Mi=[[-.5184,.39092,.00653,-.3979,-.1667,-.08534],[-.51893,.39092,.01127,-.3979,-.1667,-.08534],[-.51963,.39092,.01413,-.3979,-.1667,-.08534],[-.51919,.39091,.01341,-.39802,-.16672,-.08521],[-.5182,.39083,.00821,-.39908,-.16686,-.08406],[-.51962,.39058,.00394,-.40235,-.16731,-.08051],[-.52375,.39026,.00431,-.40644,-.16788,-.07607],[-.52648,.39018,.00691,-.4076,-.16805,-.07479],[-.52462,.39047,.00915,-.40398,-.16789,-.07828],[-.52053,.3913,.00591,-.39534,-.16965,-.0838],[-.5183,.39278,36e-5,-.38201,-.17589,-.0877],[-.5183,.39417,-.0021,-.36995,-.18259,-.08987],[-.51862,.39434,-.00138,-.36853,-.18349,-.08997],[-.51842,.39301,.00424,-.38047,-.17764,-.08681],[-.51839,.39117,.00966,-.39774,-.17084,-.08006],[-.51882,.39003,.0105,-.40978,-.16879,-.07185],[-.51895,.38943,.0085,-.41734,-.16939,-.06421],[-.52007,.38901,.00502,-.42275,-.17012,-.05835],[-.52233,.38879,.0057,-.42569,-.17053,-.05517],[-.52343,.38876,.00968,-.42602,-.17057,-.05481],[-.52173,.38885,.01194,-.42484,-.17041,-.05608],[-.51773,.3889,.01092,-.42423,-.17033,-.05675],[-.51423,.38877,.00456,-.42595,-.17057,-.05488],[-.51273,.38844,-85e-5,-.43022,-.17115,-.05024],[-.51256,.38804,-55e-5,-.4355,-.17188,-.04451],[-.51317,.38773,.00389,-.43949,-.17243,-.04018],[-.5142,.38764,.01009,-.44062,-.17259,-.03895],[-.51488,.38778,.01155,-.43884,-.17234,-.04088],[-.51472,.38804,.00884,-.43549,-.17188,-.04452],[-.51437,.38828,.00494,-.43224,-.17143,-.04805],[-.51497,.38845,.00149,-.43009,-.17114,-.05038],[-.51652,.38855,.00281,-.42882,-.17096,-.05176],[-.51833,.38865,.00596,-.42749,-.17078,-.05321],[-.51971,.38882,.00798,-.42525,-.17047,-.05564],[-.52025,.38908,.00784,-.42193,-.17001,-.05925],[-.52019,.38938,.00549,-.418,-.16947,-.06352],[-.51981,.38968,.00618,-.41409,-.16893,-.06776],[-.51942,.38995,.00936,-.41058,-.16845,-.07157],[-.51946,.39019,.01228,-.40744,-.16802,-.07498],[-.5198,.39042,.01249,-.4044,-.1676,-.07828],[-.52004,.39065,.00782,-.40135,-.16718,-.08159],[-.51996,.39084,.00285,-.39894,-.16684,-.08421],[-.51958,.39091,-2e-4,-.39802,-.16672,-.08521],[-.5194,.39092,56e-5,-.3979,-.1667,-.08534],[-.51944,.39092,.00537,-.3979,-.1667,-.08534],[-.51918,.39092,.00846,-.3979,-.1667,-.08534],[-.51862,.39092,.00904,-.3979,-.1667,-.08534],[-.51828,.39092,.00756,-.3979,-.1667,-.08534],[-.51838,.39092,.00662,-.3979,-.1667,-.08534],[-.5189,.39092,.00978,-.3979,-.1667,-.08534],[-.51954,.39092,.01304,-.3979,-.1667,-.08534],[-.52043,.39091,.01465,-.39802,-.16672,-.08521],[-.52137,.39083,.01321,-.3991,-.16687,-.08404],[-.5219,.39056,.00736,-.40263,-.16735,-.08021],[-.52192,.39011,.00282,-.40849,-.16816,-.07384],[-.52151,.38958,.00157,-.41537,-.16911,-.06637],[-.52061,.38904,.00378,-.42238,-.17007,-.05876],[-.51969,.38852,.00937,-.42915,-.17101,-.05141],[-.51873,.38804,.01251,-.43542,-.17187,-.0446],[-.51745,.38761,.01236,-.441,-.17264,-.03854],[-.51628,.38726,.01115,-.44564,-.17328,-.0335],[-.51594,.38699,.00849,-.44913,-.17376,-.02971],[-.51567,.3868,.00842,-.45158,-.1741,-.02705],[-.51361,.38664,.01158,-.45372,-.17439,-.02472],[-.50987,.3864,.01223,-.45683,-.17482,-.02135],[-.5068,.38601,.00961,-.46196,-.17553,-.01578],[-.50516,.38546,.00451,-.46905,-.1765,-.00808],[-.50432,.38488,-.00236,-.47657,-.17754,8e-5],[-.5057,.38446,-.00579,-.4821,-.1783,.0061],[-.50906,.38433,-.0032,-.48384,-.17854,.00798],[-.51043,.38446,.00276,-.48209,-.1783,.00608],[-.50679,.38463,.00999,-.47992,-.178,.00372],[-.50002,.38448,.01428,-.4818,-.17826,.00577],[-.49521,.38378,.01101,-.49095,-.17952,.0157],[-.49481,.38254,.00531,-.50717,-.18175,.03331],[-.49637,.381,.00396,-.52716,-.18451,.05503],[-.49602,.37949,.00478,-.54695,-.18723,.07651],[-.49211,.37816,.00667,-.56419,-.18961,.09523],[-.48757,.37705,.01091,-.57867,-.1916,.11096],[-.48627,.37611,.01363,-.59099,-.1933,.12433],[-.48734,.37531,.0136,-.60133,-.19473,.13557],[-.48617,.37468,.01418,-.60956,-.19586,.1445],[-.48204,.37421,.01281,-.6158,-.19672,.15128],[-.47949,.37385,.00767,-.62048,-.19736,.15636],[-.48089,.37361,.00437,-.62361,-.19779,.15976],[-.4828,.37352,.00572,-.62476,-.19795,.16101],[-.48155,.37358,.00896,-.62395,-.19784,.16012],[-.47823,.3737,.0124,-.62239,-.19763,.15843],[-.47565,.37373,.01562,-.62204,-.19758,.15805],[-.47485,.37356,.01593,-.62418,-.19787,.16038],[-.4752,.37323,.01295,-.62857,-.19848,.16514],[-.47576,.37282,.01106,-.63385,-.19921,.17088],[-.47591,.37245,.01154,-.63872,-.19988,.17617],[-.47548,.37215,.01094,-.64255,-.2004,.18032],[-.47532,.37195,.0104,-.64521,-.20077,.18321],[-.47653,.37185,.01317,-.64655,-.20095,.18467],[-.47905,.37187,.01643,-.64628,-.20092,.18437],[-.48087,.372,.01701,-.64453,-.20068,.18248],[-.47981,.37216,.01669,-.64245,-.20039,.18022],[-.47678,.37221,.01563,-.6418,-.2003,.17951],[-.47546,.37208,.01131,-.64355,-.20054,.18142],[-.47795,.37183,.00674,-.64681,-.20099,.18495],[-.4814,.37164,.00858,-.6492,-.20132,.18754],[-.4824,.37168,.01582,-.64878,-.20126,.18709],[-.48234,.37192,.022,-.64564,-.20083,.18369],[-.48279,.37221,.02652,-.64183,-.2003,.17954],[-.48304,.37236,.02973,-.6398,-.20002,.17734],[-.48224,.37228,.02768,-.64092,-.20018,.17856],[-.48173,.37198,.02139,-.6448,-.20071,.18276],[-.48223,.37163,.01714,-.64932,-.20134,.18768],[-.48275,.37142,.0162,-.65209,-.20172,.19068],[-.48238,.37136,.01563,-.65288,-.20183,.19154],[-.48162,.37136,.01604,-.65287,-.20182,.19153],[-.48206,.37144,.01997,-.6519,-.20169,.19048],[-.48431,.37172,.02296,-.64824,-.20119,.1865],[-.48663,.3723,.02,-.64065,-.20014,.17826],[-.48817,.37317,.01621,-.62929,-.19858,.16593],[-.48961,.37426,.01451,-.61515,-.19663,.15057],[-.49009,.3754,.01199,-.60023,-.19457,.13437],[-.48879,.37638,.01031,-.58739,-.1928,.12042],[-.48683,.37702,.01161,-.57911,-.19166,.11144],[-.48653,.37725,.01353,-.57608,-.19125,.10814],[-.48893,.37722,.01472,-.5765,-.1913,.1086],[-.49281,.3772,.01587,-.57675,-.19134,.10887],[-.496,.37747,.01523,-.57323,-.19085,.10505],[-.49699,.37815,.01154,-.56434,-.18963,.09539],[-.4966,.37914,.00831,-.55143,-.18785,.08138],[-.49672,.38018,.00765,-.53794,-.18599,.06673],[-.49836,.38099,.00707,-.52738,-.18454,.05526],[-.50114,.38143,.00737,-.52161,-.18374,.049],[-.50368,.38151,.01098,-.52052,-.18359,.04782],[-.50489,.38133,.01401,-.52296,-.18393,.05047],[-.5045,.38095,.01347,-.52788,-.18461,.05581],[-.50297,.38041,.01291,-.53492,-.18558,.06345],[-.50137,.3797,.01383,-.54411,-.18684,.07344],[-.50075,.37886,.01423,-.55508,-.18835,.08534],[-.50157,.37799,.01607,-.56642,-.18992,.09765],[-.50326,.37726,.02165,-.57592,-.19122,.10797],[-.50412,.37683,.02719,-.58152,-.192,.11405],[-.50376,.37677,.02882,-.58237,-.19211,.11498],[-.50283,.37701,.02816,-.57929,-.19169,.11163],[-.50136,.37738,.02544,-.57439,-.19101,.10631],[-.49901,.37771,.01854,-.57015,-.19043,.1017],[-.49645,.37783,.01169,-.56853,-.19021,.09995],[-.494,.37769,.00909,-.57038,-.19046,.10196],[-.49153,.37732,.00836,-.57519,-.19112,.10718],[-.49013,.37686,.00867,-.5812,-.19195,.11371],[-.49133,.3765,.01124,-.5859,-.1926,.11881],[-.49432,.37641,.01339,-.58699,-.19275,.11999],[-.49576,.37666,.01341,-.58386,-.19232,.11659],[-.49353,.37708,.01345,-.57836,-.19156,.11063],[-.48995,.37742,.01362,-.57385,-.19094,.10572],[-.48985,.37753,.01242,-.57242,-.19074,.10417],[-.49509,.37751,.01229,-.57265,-.19077,.10443],[-.50208,.37772,.01552,-.57003,-.19041,.10157],[-.50604,.37848,.01867,-.56011,-.18905,.0908],[-.50552,.37985,.01893,-.54214,-.18657,.0713],[-.50246,.38154,.01676,-.52011,-.18354,.04737],[-.49956,.38305,.01053,-.50047,-.18083,.02604],[-.49866,.38398,.00189,-.48833,-.17916,.01286],[-.50124,.38426,-.00224,-.48468,-.17866,.0089],[-.5071,.38415,-79e-5,-.48615,-.17886,.01049],[-.51315,.38405,.0031,-.48742,-.17903,.01187],[-.51613,.38428,.00983,-.48441,-.17862,.00861],[-.51681,.3849,.01675,-.4763,-.1775,-2e-4],[-.51774,.38575,.01833,-.46528,-.17598,-.01217],[-.51916,.38656,.01667,-.45473,-.17453,-.02363],[-.51966,.38713,.01625,-.44735,-.17351,-.03164],[-.51961,.38737,.01589,-.44415,-.17307,-.03511],[-.5205,.38736,.01579,-.44431,-.17309,-.03494],[-.52242,.38725,.01841,-.44578,-.1733,-.03335],[-.52427,.38721,.02043,-.44621,-.17336,-.03288],[-.52563,.38739,.01844,-.44393,-.17304,-.03536],[-.52676,.3878,.01555,-.43854,-.1723,-.04121],[-.52734,.38839,.01272,-.43089,-.17125,-.04951],[-.52716,.38903,.00895,-.42253,-.17009,-.0586],[-.52657,.38961,.00859,-.4149,-.16904,-.06688],[-.52567,.39008,.01167,-.40881,-.1682,-.0735],[-.52522,.39043,.01332,-.40423,-.16757,-.07846],[-.52523,.3907,.01439,-.40082,-.1671,-.08217],[-.52427,.39086,.01483,-.39868,-.16681,-.08449],[-.52262,.39091,.01174,-.39798,-.16671,-.08525],[-.522,.39092,.00879,-.3979,-.1667,-.08534],[-.52126,.39092,.00943,-.3979,-.1667,-.08534],[-.51889,.39092,.01101,-.3979,-.1667,-.08534],[-.51714,.39092,.01237,-.39787,-.16671,-.08535],[-.51688,.391,.01312,-.39717,-.16711,-.08546],[-.5164,.39167,.01063,-.39143,-.17037,-.08639],[-.51668,.39323,.00582,-.37804,-.17798,-.08856],[-.51805,.39432,.00132,-.36869,-.1833,-.09008],[-.51843,.39429,-.00206,-.36896,-.18314,-.09004],[-.51731,.39434,-.00109,-.36851,-.1834,-.09011],[-.51674,.39487,.00423,-.36392,-.186,-.09085],[-.51778,.39433,.00741,-.36857,-.18336,-.0901],[-.51897,.3925,.00872,-.38436,-.17439,-.08754],[-.51864,.3913,.01105,-.39461,-.16857,-.08587],[-.51717,.39134,.01015,-.3943,-.16874,-.08592],[-.51715,.39203,.00709,-.38835,-.17213,-.08689],[-.51781,.39244,.00764,-.38481,-.17414,-.08746],[-.51778,.39254,.00937,-.38394,-.17463,-.08761],[-.51721,.39295,.01026,-.38049,-.17659,-.08817],[-.51669,.39398,.01031,-.37159,-.18165,-.08961],[-.51714,.39514,.00536,-.36168,-.18727,-.09122],[-.51815,.39591,-.00197,-.35503,-.19105,-.0923],[-.51864,.3966,-.00511,-.34911,-.19442,-.09325],[-.51893,.39714,-.00443,-.34444,-.19707,-.09401],[-.5192,.39641,.00108,-.35077,-.19347,-.09299],[-.51909,.39413,.0102,-.37033,-.18236,-.08981],[-.52004,.39187,.01585,-.38969,-.17136,-.08667],[-.52369,.39102,.01747,-.39702,-.1672,-.08548],[-.52796,.39092,.01701,-.39787,-.16672,-.08535],[-.53041,.39092,.01386,-.3979,-.1667,-.08534],[-.52967,.39092,.01278,-.39788,-.16671,-.08534],[-.52529,.39099,.016,-.39732,-.16703,-.08544],[-.52017,.39151,.01813,-.39279,-.16961,-.08617],[-.51805,.39259,.0172,-.38352,-.17487,-.08767],[-.51758,.39296,.01305,-.38035,-.17667,-.08819],[-.51717,.39226,.00593,-.38641,-.17323,-.08721],[-.51763,.39135,.00134,-.39422,-.16879,-.08594],[-.51913,.39097,.00174,-.39745,-.16696,-.08541],[-.52006,.39092,.00584,-.39788,-.16671,-.08534],[-.5202,.39092,.01362,-.3979,-.1667,-.08534],[-.52007,.39092,.02013,-.3979,-.1667,-.08534],[-.5196,.39092,.02016,-.3979,-.1667,-.08534],[-.51935,.39092,.01626,-.3979,-.1667,-.08534],[-.52016,.39092,.01052,-.3979,-.1667,-.08534],[-.52172,.39092,.00494,-.3979,-.1667,-.08534],[-.52275,.39092,.00403,-.3979,-.1667,-.08534],[-.5225,.39092,.00586,-.3979,-.1667,-.08534],[-.52145,.39092,.00669,-.3979,-.1667,-.08534],[-.52036,.39093,.00667,-.39783,-.16674,-.08535],[-.5194,.39098,.00368,-.39741,-.16702,-.08537],[-.51848,.39103,-44e-5,-.39717,-.16753,-.08491],[-.51768,.39088,-23e-5,-.39896,-.16768,-.0831],[-.51748,.39062,.00279,-.40215,-.1677,-.08019],[-.51837,.39033,.00723,-.40561,-.16788,-.07681],[-.51953,.39007,.01263,-.40903,-.16825,-.07324],[-.51962,.38978,.01382,-.41279,-.16875,-.06917],[-.51776,.38942,.00996,-.41746,-.16939,-.0641],[-.51535,.389,.00416,-.42292,-.17015,-.05817],[-.51746,.38864,15e-5,-.42766,-.1708,-.05302],[-.52458,.38851,.0027,-.42926,-.17102,-.05129],[-.52862,.38874,.00999,-.42631,-.17061,-.05449],[-.52463,.3892,.01527,-.42025,-.16978,-.06107],[-.51834,.38961,.01473,-.41496,-.16905,-.06682],[-.51537,.38968,.00829,-.41406,-.16893,-.06779],[-.51545,.38935,.00167,-.41836,-.16952,-.06313],[-.51648,.3888,.0012,-.42554,-.17051,-.05533],[-.51696,.3883,.00412,-.43199,-.1714,-.04832],[-.51608,.38807,.00726,-.43507,-.17182,-.04497],[-.5135,.38814,.00933,-.43425,-.17179,-.04576],[-.51102,.38847,.0063,-.43031,-.17184,-.04926],[-.51068,.38881,.00105,-.42637,-.17197,-.05266],[-.51163,.38874,-.0021,-.4268,-.17136,-.05307],[-.51252,.38849,-.00325,-.42968,-.17116,-.05072],[-.51236,.38816,-9e-5,-.43389,-.17166,-.04625],[-.51167,.38775,.00385,-.43925,-.1724,-.04044],[-.51173,.38735,.00386,-.44444,-.17311,-.0348],[-.51217,.38708,.00236,-.44795,-.1736,-.03099],[-.51124,.387,-15e-5,-.44902,-.17374,-.02983],[-.50834,.38704,-54e-5,-.44844,-.17366,-.03046],[-.5051,.38704,.00352,-.44852,-.17367,-.03037],[-.50308,.38677,.00699,-.45195,-.17415,-.02665],[-.50269,.38615,.00838,-.46005,-.17526,-.01785],[-.50397,.38524,.00667,-.47194,-.1769,-.00494],[-.50611,.38424,.00168,-.48491,-.17869,.00915],[-.50721,.38339,-59e-5,-.49612,-.18023,.02131],[-.50622,.38278,7e-4,-.50395,-.18131,.02982],[-.50419,.38244,.0045,-.50846,-.18193,.03472],[-.50348,.38228,.00958,-.51056,-.18222,.037],[-.50423,.38223,.01114,-.51119,-.18231,.03768],[-.50427,.38223,.01082,-.51116,-.1823,.03765],[-.5027,.3822,.01062,-.51157,-.18236,.03809],[-.50036,.38202,.00968,-.51398,-.18269,.04071],[-.49793,.38157,.01059,-.51977,-.18349,.047],[-.49597,.38085,.01184,-.52912,-.18478,.05715],[-.49502,.37999,.01111,-.54043,-.18634,.06944],[-.49568,.37921,.00786,-.55056,-.18773,.08043],[-.49851,.3788,.00283,-.55595,-.18847,.08629],[-.50233,.37891,.00267,-.55445,-.18827,.08465],[-.50392,.3795,.00801,-.54675,-.18721,.0763],[-.50198,.38028,.01443,-.53656,-.1858,.06523],[-.49939,.38088,.01923,-.52874,-.18472,.05674],[-.49859,.38103,.0182,-.5268,-.18446,.05464],[-.49846,.38069,.01405,-.53125,-.18507,.05946],[-.49792,.38004,.01052,-.53974,-.18624,.06869],[-.49828,.37936,.00856,-.54865,-.18747,.07836],[-.49959,.37889,.0113,-.55466,-.1883,.08488],[-.49995,.3788,.01418,-.55587,-.18846,.0862],[-.49934,.37909,.0131,-.5521,-.18794,.0821],[-.49964,.37967,.00918,-.5445,-.1869,.07385],[-.50061,.3804,.00423,-.53503,-.18559,.06357],[-.49972,.38108,.00345,-.52613,-.18437,.0539],[-.49675,.38153,.00625,-.52027,-.18356,.04754],[-.49459,.38164,.00957,-.51892,-.18337,.04608],[-.49507,.38144,.01112,-.52144,-.18372,.04881],[-.49804,.38118,.00817,-.52489,-.1842,.05256],[-.50222,.38112,.00577,-.52571,-.18431,.05345],[-.50438,.38139,.00646,-.52216,-.18382,.0496],[-.50208,.38187,.00897,-.51582,-.18294,.04271],[-.49779,.38228,.01101,-.51049,-.18221,.03693],[-.49533,.38236,.00739,-.50951,-.18208,.03586],[-.49519,.38207,.00143,-.51323,-.18259,.0399],[-.49683,.38164,-.00301,-.51892,-.18337,.04607],[-.49991,.38135,-.00411,-.52269,-.18389,.05017],[-.50145,.38138,.00192,-.52222,-.18383,.04966],[-.49938,.3817,.00982,-.5181,-.18326,.04519],[-.49646,.38208,.014,-.5131,-.18257,.03976],[-.49606,.38232,.01173,-.50999,-.18214,.03638],[-.4978,.38234,.00547,-.50974,-.18211,.03611],[-.49928,.38221,.00213,-.51146,-.18234,.03798],[-.49936,.38205,.0015,-.51357,-.18264,.04027],[-.49889,.38194,.00333,-.51495,-.18282,.04176],[-.49867,.38192,.00537,-.51528,-.18287,.04212],[-.49886,.38195,.00443,-.51487,-.18281,.04168],[-.4993,.38198,.00288,-.51445,-.18276,.04123],[-.49867,.38191,.00224,-.51529,-.18287,.04214],[-.49614,.38163,.00578,-.51899,-.18338,.04616],[-.49358,.38104,.01145,-.52672,-.18445,.05455],[-.49374,.38016,.01431,-.53812,-.18602,.06692],[-.49658,.37919,.01476,-.55085,-.18777,.08075],[-.49958,.37836,.01244,-.56158,-.18925,.0924],[-.50067,.37789,.01111,-.56778,-.1901,.09914],[-.49987,.37778,.0126,-.56926,-.19031,.10074],[-.4979,.37785,.01567,-.56822,-.19016,.09961],[-.49529,.37788,.01841,-.56795,-.19013,.09932],[-.49296,.37765,.01708,-.57083,-.19052,.10245],[-.49291,.3772,.01423,-.57678,-.19134,.10891],[-.49612,.37671,.01263,-.58314,-.19222,.11582],[-.50015,.37647,.01505,-.58622,-.19264,.11915],[-.50161,.37666,.02212,-.58381,-.19231,.11654],[-.50038,.37718,.02701,-.57705,-.19138,.1092],[-.49721,.37772,.0268,-.57002,-.19041,.10156],[-.49447,.37793,.02089,-.56726,-.19003,.09857],[-.49351,.37764,.01325,-.57101,-.19055,.10265],[-.49402,.37696,.01089,-.57987,-.19177,.11226],[-.49622,.3762,.01281,-.58978,-.19313,.12303],[-.49804,.37568,.01779,-.59652,-.19406,.13034],[-.49805,.37557,.02159,-.59796,-.19426,.13191],[-.49682,.3758,.02145,-.59504,-.19386,.12874],[-.49509,.37612,.02113,-.59079,-.19327,.12412],[-.49385,.37632,.0211,-.58826,-.19292,.12138],[-.4942,.37628,.02272,-.58879,-.193,.12195],[-.49582,.37607,.02435,-.59148,-.19337,.12487],[-.49726,.37586,.02347,-.59428,-.19375,.12791],[-.49735,.37576,.02155,-.59554,-.19393,.12928],[-.49691,.37581,.01788,-.59491,-.19384,.1286],[-.49694,.37595,.01575,-.5931,-.19359,.12663],[-.49774,.3761,.01826,-.5911,-.19331,.12445],[-.49816,.37621,.02149,-.58963,-.19311,.12286],[-.49721,.37624,.02397,-.58921,-.19306,.12241],[-.49528,.37617,.02357,-.59019,-.19319,.12347],[-.49395,.37598,.02016,-.5926,-.19352,.12608],[-.49443,.37574,.01834,-.59577,-.19396,.12953],[-.49583,.37553,.01866,-.59854,-.19434,.13253],[-.49609,.37542,.0215,-.59998,-.19454,.1341],[-.49462,.3754,.02592,-.60016,-.19456,.13429],[-.49269,.37542,.02586,-.59993,-.19453,.13404],[-.49241,.37541,.02114,-.60005,-.19455,.13417],[-.49382,.37538,.01636,-.60043,-.1946,.13459],[-.49474,.37538,.01282,-.60044,-.1946,.1346],[-.49342,.37545,.01241,-.59961,-.19449,.1337],[-.49183,.37557,.01499,-.59805,-.19427,.13201],[-.49238,.37572,.017,-.59606,-.194,.12984],[-.49366,.37589,.01898,-.59388,-.1937,.12748],[-.49267,.37603,.0208,-.59202,-.19344,.12545],[-.48926,.37607,.01836,-.59149,-.19337,.12488],[-.48638,.37593,.01392,-.59331,-.19362,.12686],[-.48621,.37562,.01257,-.59739,-.19418,.13129],[-.48812,.37526,.01309,-.60205,-.19482,.13635],[-.49022,.37504,.01481,-.60488,-.19521,.13942],[-.491,.37508,.01849,-.6044,-.19515,.1389],[-.48972,.37533,.01993,-.60115,-.1947,.13537],[-.48701,.37563,.0161,-.59723,-.19416,.13112],[-.48578,.37583,.01004,-.59459,-.1938,.12824],[-.48781,.37591,.00488,-.59354,-.19365,.1271],[-.49016,.37596,.00254,-.59296,-.19357,.12647],[-.48944,.37605,.00521,-.59177,-.19341,.12518],[-.48682,.3762,.01108,-.58985,-.19314,.1231],[-.48685,.37638,.01429,-.5874,-.19281,.12043],[-.49068,.37666,.01447,-.58378,-.19231,.11651],[-.49438,.37712,.01545,-.57776,-.19148,.10997],[-.49466,.37779,.0155,-.56912,-.19029,.10059],[-.49213,.37849,.01232,-.55997,-.18903,.09065],[-.48894,.37895,.00906,-.5539,-.18819,.08406],[-.4875,.37898,.00761,-.55351,-.18814,.08363],[-.48983,.37863,.00616,-.55813,-.18877,.08866],[-.49462,.37818,.00614,-.564,-.18958,.09503],[-.49764,.37798,.00994,-.56665,-.18995,.09791],[-.49766,.37819,.01407,-.56382,-.18956,.09483],[-.49695,.37874,.01376,-.55664,-.18857,.08703],[-.49667,.37938,.01055,-.5484,-.18743,.07808],[-.49695,.37984,.00801,-.5423,-.18659,.07146],[-.49851,.38003,.00638,-.53981,-.18625,.06876],[-.50074,.37998,.00584,-.5405,-.18635,.06951],[-.50209,.37978,.00853,-.54314,-.18671,.07237],[-.50191,.37949,.01482,-.54685,-.18722,.0764],[-.50066,.37913,.02108,-.55157,-.18787,.08153],[-.49912,.37868,.02345,-.55743,-.18868,.0879],[-.49852,.3782,.02249,-.56377,-.18955,.09478],[-.4996,.37782,.02103,-.56864,-.19022,.10007],[-.50102,.37775,.0195,-.56956,-.19035,.10106],[-.50143,.37811,.01633,-.56491,-.18971,.09602],[-.5013,.37887,.01278,-.55501,-.18834,.08527],[-.50126,.37986,.01167,-.54202,-.18655,.07116],[-.50134,.38088,.01232,-.5288,-.18473,.0568],[-.50218,.38175,.01159,-.51746,-.18317,.04449],[-.50396,.38242,.00942,-.50866,-.18196,.03493],[-.50518,.38295,.00828,-.50178,-.18101,.02746],[-.50451,.3834,.00816,-.49591,-.1802,.02108],[-.50275,.38381,.00587,-.49061,-.17947,.01533],[-.50153,.38416,99e-5,-.48608,-.17885,.01041],[-.50147,.38442,-.00315,-.48265,-.17838,.00669],[-.50241,.3846,-.00398,-.48025,-.17805,.00408],[-.50368,.38476,-.00272,-.47822,-.17777,.00188],[-.50497,.38496,-.00193,-.47562,-.17741,-94e-5],[-.50607,.38526,-6e-4,-.47166,-.17686,-.00524],[-.50632,.3857,.00333,-.466,-.17608,-.01139],[-.50557,.38626,.00691,-.45864,-.17507,-.01938],[-.50496,.38697,.00645,-.44953,-.17396,-.02907],[-.50545,.38801,.00288,-.43697,-.17367,-.04084],[-.50721,.38979,-84e-5,-.41755,-.1762,-.05512],[-.50983,.39221,-.00355,-.39282,-.18205,-.06985],[-.51232,.39443,-.00729,-.37084,-.18856,-.08124],[-.51403,.39567,-.01279,-.35862,-.19222,-.08752],[-.51458,.39554,-.01595,-.35911,-.19064,-.08914],[-.51427,.39448,-.01433,-.36809,-.18519,-.08814],[-.51371,.39338,-.01065,-.37739,-.1797,-.08691],[-.51326,.393,-.00831,-.38049,-.17747,-.08702],[-.51339,.39355,-.00741,-.37545,-.17978,-.08855],[-.51458,.39427,-.00596,-.36914,-.18309,-.08993],[-.51606,.39392,-.00425,-.37214,-.18134,-.08951],[-.51641,.39253,-.00422,-.38409,-.17455,-.08758],[-.51536,.39143,-.00473,-.39355,-.16917,-.08605],[-.51393,.3916,-.00311,-.39203,-.17003,-.08629],[-.51393,.3929,7e-4,-.38088,-.17637,-.0881],[-.51485,.39407,.00433,-.3708,-.18209,-.08974],[-.51549,.39489,.00601,-.36375,-.1861,-.09088],[-.51591,.39639,.00778,-.35089,-.1934,-.09297],[-.51622,.39841,.0115,-.33355,-.20326,-.09578],[-.51627,.39889,.01481,-.32944,-.20559,-.09644],[-.51597,.39689,.01524,-.34657,-.19586,-.09367],[-.51561,.3945,.01321,-.36716,-.18416,-.09033],[-.51566,.39421,.01027,-.36965,-.18275,-.08992],[-.51592,.39613,.00714,-.35316,-.19212,-.0926],[-.51608,.39841,.00337,-.33351,-.20328,-.09579],[-.51625,.39955,77e-5,-.32378,-.20881,-.09736],[-.51647,.39957,.00182,-.32358,-.20892,-.0974],[-.51668,.39982,.00456,-.32141,-.21016,-.09775],[-.51676,.40112,.00534,-.31028,-.21648,-.09955],[-.51678,.40234,.00487,-.29979,-.22244,-.10125],[-.51697,.40201,.00571,-.30259,-.22084,-.1008],[-.51679,.40032,.00666,-.31714,-.21258,-.09844],[-.5156,.3988,.0049,-.33022,-.20515,-.09632],[-.5141,.3986,.00273,-.33189,-.2042,-.09605],[-.51396,.39936,.00455,-.32541,-.20788,-.0971],[-.5159,.39902,.0087,-.32832,-.20623,-.09663],[-.51869,.39611,.011,-.35328,-.19205,-.09258],[-.52101,.39256,.01314,-.38382,-.1747,-.08763],[-.52112,.39117,.01794,-.39574,-.16793,-.08569],[-.51727,.39158,.02174,-.39222,-.16993,-.08626],[-.51451,.3928,.01874,-.38175,-.17587,-.08796],[-.51507,.39317,.01084,-.37854,-.1777,-.08848],[-.51626,.39221,.00541,-.38679,-.17301,-.08714],[-.51655,.39133,.00343,-.39433,-.16873,-.08592],[-.51625,.39135,.00118,-.39421,-.1688,-.08594],[-.51635,.39183,-11e-5,-.39011,-.17113,-.0866],[-.51682,.39187,.00215,-.38977,-.17132,-.08665],[-.51717,.39137,.00539,-.39414,-.16903,-.0857],[-.51741,.39083,.00624,-.39958,-.16758,-.08267],[-.51775,.39023,.00636,-.40692,-.168,-.07546],[-.51943,.38959,.0082,-.41526,-.16909,-.06648],[-.52267,.38908,.00962,-.42191,-.17001,-.05927],[-.52503,.38883,.00854,-.42512,-.17045,-.05578],[-.52411,.38887,.00831,-.42464,-.17039,-.0563],[-.52046,.38907,.01114,-.42199,-.17002,-.05918],[-.51687,.38924,.01368,-.41974,-.16971,-.06162],[-.51554,.38921,.01398,-.42012,-.16976,-.06121],[-.51657,.38894,.01441,-.42372,-.17026,-.0573],[-.51843,.38849,.01521,-.42953,-.17106,-.05099],[-.51918,.388,.01286,-.43592,-.17194,-.04406],[-.51809,.38754,.00772,-.44195,-.17277,-.03751],[-.51626,.38709,.00518,-.44779,-.17357,-.03116],[-.51603,.38662,.00593,-.45397,-.17442,-.02446],[-.51828,.38614,.00679,-.46019,-.17528,-.01769],[-.52137,.38577,.00919,-.46507,-.17595,-.0124],[-.52267,.38562,.01483,-.46696,-.17621,-.01035],[-.52084,.38574,.01945,-.46536,-.17599,-.01208],[-.51702,.38604,.01897,-.46155,-.17547,-.01622],[-.51401,.38632,.01591,-.45785,-.17496,-.02024],[-.51303,.38644,.01369,-.45624,-.17474,-.02199],[-.51358,.38636,.0109,-.45731,-.17488,-.02083],[-.51445,.38614,.00793,-.46024,-.17529,-.01765],[-.5148,.38588,.00914,-.46355,-.17574,-.01405],[-.51493,.3857,.01357,-.46589,-.17607,-.01151],[-.51562,.38567,.01615,-.46639,-.17614,-.01097],[-.51667,.3858,.01659,-.46467,-.1759,-.01283],[-.51718,.38609,.01593,-.46082,-.17537,-.01702],[-.51674,.38651,.01237,-.45538,-.17462,-.02293],[-.51597,.38698,.00639,-.44928,-.17378,-.02954],[-.51582,.38742,.00202,-.44348,-.17298,-.03584],[-.51605,.3878,88e-5,-.43861,-.17231,-.04113],[-.51566,.38808,.00159,-.43491,-.1718,-.04515],[-.51491,.38827,.00474,-.43243,-.17146,-.04784],[-.51487,.38837,.00967,-.43109,-.17127,-.0493],[-.51546,.3884,.0116,-.43073,-.17122,-.04969],[-.51551,.38837,.01017,-.43114,-.17128,-.04925],[-.51474,.38829,.00906,-.43219,-.17142,-.0481],[-.51413,.38816,.0073,-.43385,-.17165,-.0463],[-.51423,.388,.00483,-.43599,-.17195,-.04398],[-.51474,.38783,.0061,-.4382,-.17225,-.04158],[-.51516,.38768,.00921,-.44006,-.17251,-.03956],[-.51458,.38757,.00906,-.44159,-.17272,-.03789],[-.51226,.38742,.00731,-.44348,-.17298,-.03584],[-.50974,.38718,.00514,-.44664,-.17342,-.03241],[-.50988,.38682,54e-5,-.45128,-.17405,-.02737],[-.51293,.38644,-.00251,-.45635,-.17475,-.02187],[-.51531,.38615,43e-5,-.46013,-.17527,-.01776],[-.51421,.38603,.00567,-.46162,-.17548,-.01614],[-.51125,.38604,.0101,-.46147,-.17546,-.01631],[-.50873,.38604,.01394,-.46156,-.17547,-.01622],[-.50706,.38587,.0133,-.4637,-.17577,-.01389],[-.50559,.3855,.00793,-.46851,-.17643,-.00866],[-.5045,.38499,.00365,-.47514,-.17734,-.00146],[-.50481,.38449,.00114,-.48176,-.17825,.00573],[-.50635,.38412,73e-5,-.48658,-.17892,.01096],[-.50669,.38394,.00463,-.48884,-.17923,.01341],[-.50467,.38391,.00828,-.48927,-.17929,.01388],[-.50249,.38389,.00806,-.48948,-.17932,.01411],[-.50378,.38381,.00661,-.49052,-.17946,.01524],[-.50829,.38371,.00424,-.49189,-.17965,.01672],[-.51158,.38369,.00266,-.4921,-.17968,.01695],[-.51127,.38385,.00607,-.49011,-.1794,.01479],[-.50954,.38415,.01098,-.48616,-.17886,.0105],[-.50878,.38452,.01315,-.48134,-.17819,.00526],[-.50918,.38488,.01408,-.47667,-.17755,19e-5],[-.50919,.38516,.01297,-.47298,-.17704,-.00381],[-.50741,.38529,.00944,-.47126,-.17681,-.00568],[-.50578,.38519,.00695,-.47264,-.177,-.00418],[-.50688,.38481,.00589,-.47757,-.17768,.00117],[-.50993,.38423,.00694,-.48508,-.17871,.00933],[-.51228,.38362,.01122,-.49303,-.17981,.01796],[-.51265,.38315,.01407,-.49924,-.18066,.02471],[-.5117,.38289,.01293,-.50262,-.18113,.02837],[-.51079,.38283,.01104,-.50333,-.18123,.02915],[-.51024,.38291,.0088,-.50234,-.18109,.02807],[-.50985,.38303,.00748,-.50069,-.18086,.02628],[-.50974,.38315,.01128,-.49916,-.18065,.02462],[-.51025,.38323,.01726,-.49815,-.18051,.02352],[-.51135,.38326,.02095,-.49776,-.18046,.0231],[-.51218,.38325,.02249,-.49793,-.18048,.02329],[-.51211,.3832,.0199,-.49857,-.18057,.02398],[-.5119,.38313,.01451,-.49949,-.1807,.02498],[-.51239,.38307,.01138,-.50027,-.1808,.02583],[-.51329,.38307,.01065,-.50028,-.18081,.02584],[-.51382,.38316,.01211,-.499,-.18063,.02444],[-.51353,.38337,.01511,-.49638,-.18027,.0216],[-.51252,.38363,.01466,-.49289,-.17979,.01781],[-.51169,.38393,.01133,-.48901,-.17925,.01359],[-.51213,.38427,.00866,-.48464,-.17865,.00885],[-.51393,.3847,.00724,-.47904,-.17788,.00277],[-.51567,.38528,.01046,-.4714,-.17683,-.00553],[-.51622,.38602,.01622,-.46178,-.1755,-.01597],[-.51583,.38681,.01796,-.45146,-.17408,-.02718],[-.51491,.3875,.01628,-.44247,-.17284,-.03694],[-.51417,.38795,.01063,-.43663,-.17204,-.04329],[-.51404,.38809,.00257,-.43483,-.17179,-.04524],[-.51388,.38792,-26e-5,-.43702,-.17209,-.04286],[-.51322,.38749,.00111,-.44255,-.17285,-.03686],[-.51198,.38688,.00386,-.45059,-.17396,-.02812],[-.51071,.38614,.0081,-.46016,-.17528,-.01774],[-.51078,.38541,.00868,-.46978,-.1766,-.00728],[-.51264,.38481,.00706,-.47756,-.17767,.00116],[-.51486,.38448,.00833,-.48185,-.17827,.00582],[-.5155,.38444,.01152,-.48237,-.17834,.00638],[-.51375,.38457,.01672,-.48061,-.17809,.00447],[-.51087,.3847,.01963,-.47892,-.17786,.00264],[-.50913,.38471,.01566,-.47888,-.17786,.00259],[-.50939,.38461,.00969,-.4802,-.17804,.00404],[-.5108,.38452,.00384,-.48132,-.17819,.00525],[-.51099,.38456,-0,-.48086,-.17813,.00475],[-.50873,.3847,.00211,-.47892,-.17786,.00264],[-.5065,.38485,.00595,-.477,-.1776,56e-5],[-.50663,.38486,.00901,-.47692,-.17759,47e-5],[-.50751,.38465,.01168,-.47968,-.17797,.00346],[-.50735,.38423,.01115,-.48509,-.17871,.00934],[-.50764,.38372,.00905,-.49179,-.17964,.01662],[-.5093,.38327,.00858,-.49756,-.18043,.02288],[-.51136,.38307,.01057,-.50022,-.1808,.02577],[-.51218,.38317,.01526,-.49899,-.18063,.02443],[-.5101,.38344,.0181,-.49546,-.18014,.0206],[-.50651,.38363,.01578,-.49297,-.1798,.0179],[-.5045,.38351,.01014,-.49446,-.18,.01952],[-.5055,.38305,.00424,-.50053,-.18084,.02611],[-.50844,.38238,.00512,-.5092,-.18203,.03552],[-.51044,.38174,.01228,-.51755,-.18318,.04459],[-.51005,.38127,.01874,-.52366,-.18402,.05122],[-.50849,.38099,.02218,-.52729,-.18453,.05516],[-.50739,.38085,.02008,-.52919,-.18479,.05722],[-.50734,.38079,.01502,-.53001,-.1849,.05812]];var Si=[[-.3761,602.4562,621.7476,52.3795,20],[-.3939,605.8844,613.0269,53.3008,28],[-.3959,607.9755,612.1641,53.4839,37],[-.3862,603,626.6579,51.8631,38],[-.398,598.0255,638.6069,49.3116,43],[-.428,600.4559,633.201,47.3867,41],[-.4296,606.2028,621.5934,46.4703,41],[-.42,606.3166,620.9121,45.9033,41],[-.41,601.5686,626.9763,45.4192,41],[-.4,600.5697,626.2003,45.3404,39],[-.39,603.66,619.0011,45.6697,39],[-.38,604.8848,612.1393,45.9745,38],[-.37,604.8862,613.4566,45.9659,37],[-.36,604.1127,618.3222,45.6226,38],[-.3499,603.7724,620.1354,44.9411,38],[-.338,601.8876,628.883,44.1129,68],[-.3199,599.6831,635.8373,43.8048,70],[-.3,602.2279,627.8827,44.5015,70],[-.2798,606.4307,618.0276,45.7353,91],[-.2539,606.6562,616.2549,46.6967,94],[-.2102,603.7735,623.9996,47.2426,105],[-.1722,599.6831,631.6331,47.8418,105],[-.1685,600.3424,629.542,48.8376,105],[-.1741,603.6593,623.4541,50.1502,101],[-.1941,604.8855,620.1156,51.6596,95],[-.228,605.1127,618.1163,53.3747,94],[-.2578,605.7721,617.6842,55.027,95],[-.2779,604.7724,622.3414,56.1836,94],[-.2896,602.2279,629.3158,56.9179,95],[-.2899,601.3421,631.2017,57.7728,99],[-.2637,603.0004,627.1127,58.9499,154],[-.2381,604.7721,623.4566,59.9963,155],[-.2121,604.8855,623.3428,60.407,162],[-.1939,603.9996,626.0004,60.2064,162],[-.1821,603.0007,628.7717,59.8319,163],[-.1538,602.2272,629.7714,59.6414,162],[-.1301,602.8873,628.8859,59.6805,162],[-.108,603.1131,627.1141,59.7776,160],[-.08,603.8862,626.2283,59.7291,160],[-.0521,603.8859,627.1145,59.423,161],[-.0321,603,628.9996,58.9086,161],[-.0201,602.1138,630.7721,58.3896,171],[-.0101,602.0007,630.8859,58.049,171],[-.0042,602.1134,630.1134,57.8831,166],[-.0142,602.8862,630.0004,57.7835,159],[-.04,602.8862,630,57.6764,159],[-.0659,602.1134,630,57.5464,167],[-.0798,602.0007,630,57.4069,173],[-.0878,602.1131,630.0004,57.2893,173],[-.086,602.7731,630.1134,57.2398,168],[-.0741,602.1131,630.8866,57.2883,168],[-.0741,602.0004,630.9993,57.427,172],[-.088,602,630.8866,57.6416,172],[-.0959,602,630.1134,57.9186,172],[-.0919,602,630.0004,58.2317,170],[-.09,602,629.9996,58.577,174],[-.0881,602,629.8869,59.0272,170],[-.0841,601.9996,629.2276,59.6527,177],[-.0943,601.8862,630.1141,60.3831,186],[-.122,601.0007,631.8851,61.1109,186],[-.1537,600.341,632.5445,61.8957,184],[-.1617,601.8855,630.0021,62.6467,175],[-.1398,602.4307,628.1375,62.8712,174],[-.1122,599.0007,633.8851,62.4683,165],[-.0941,595.7969,638.52,62.3058,153],[-.0882,598.1141,632.8862,63.0835,122],[-.0841,601.3183,626.4778,64.2724,113],[-.0943,600.2265,629.6604,65.1155,112],[-.1221,600.3403,631.0915,65.6278,108],[-.1579,602.4307,626.9124,65.7656,107],[-.1857,600.5431,629.593,65.0438,87],[-.1936,595.0018,643.089,63.7746,44],[-.1755,590.0259,650.1744,63.228,42],[-.1338,592.57,643.3137,64.1394,42],[-.07,599.3173,630.687,65.8271,42],[-.0063,601.4275,624.0521,66.739,32],[.0336,598.5448,632.5704,66.11,17],[.0478,592.5707,645.4034,64.983,0],[.0499,591.0252,646.2914,64.9154,0],[.0478,596.7717,635.0245,65.9854,0],[.0338,600.7473,630.8256,66.813,0],[0,595.8855,640.5679,66.6707,0],[-.0338,590.0259,653.8331,66.6717,0],[-.0458,591.6842,650.8359,68.1528,0],[-.042,598.4303,632.481,70.5568,0],[-.042,601.0879,624.7331,71.8958,0],[-.0459,596.9996,636.2067,71.4595,0],[-.0378,592.7972,643.2925,70.5976,0],[-.0179,594.2283,638.5661,70.3915,0],[.0102,597.4314,636.7965,70.46,0],[.044,596.8866,640.4328,70.3104,1],[.0863,595.6813,640.771,70.2021,53],[.128,598.66,639.1145,70.3678,53],[.1903,599.7724,638.453,70.6025,42],[.2619,599.341,640.2038,70.9298,40],[.3356,601.1134,636.66,71.5478,35],[.3876,603.5434,631.2538,71.899,6],[.3975,602.4303,635.0255,71.0931,0],[.3881,597.2286,646.2021,69.5167,0],[.3762,593.9121,651.5165,68.7393,0],[.3841,597.3428,645.4289,69.6825,0],[.4059,603.5441,634.7994,71.5618,0],[.4133,606.4289,630.4817,72.6369,0],[.3853,604.7714,637.0018,72.0648,0],[.3039,601.2279,644.0883,70.7287,0],[.2043,599.3424,644.5431,69.9801,0],[.1467,600.1145,641.3392,70.2864,0],[.1266,601.8873,639.7724,71.4136,0],[.1387,603.2258,636.6604,72.9322,0],[.1923,605.5445,631.7986,74.0357,0],[.2843,604.6579,633.0252,73.9338,0],[.3718,601.2283,641.5431,73.0452,0],[.4577,599.5697,646.4062,72.8283,0],[.5296,602.0007,640.2258,73.8796,0],[.5655,604.6579,635.0252,75.2223,0],[.5756,604.7721,637.1138,75.9398,0],[.5634,603.2269,639.9773,76.3163,1],[.5192,602.9996,636.3414,76.6938,1],[.4254,602.6586,635.0248,76.6475,0],[.2796,600.0014,640.8851,76.1798,0],[.12,597.7969,645.6331,76.4171,0],[-.0399,601.1152,640.6572,78.1048,0],[-.198,605.6582,632.9097,80.2551,0],[-.3499,607.7429,631.1451,81.3006,0],[-.5,607.7492,631.2504,81.1049,0],[-.6499,607.5,631.5,80.9204,0],[-.7972,607.25,631.75,81.6357,0],[-.9132,607,632,82.9535,0],[-.9409,606.75,632.25,84.1826,0],[-.9136,606.5,632.5,85.0053,0],[-.8599,606.25,632.75,85.319,0],[-.8022,606,633,85.0865,0],[-.7561,605.75,633.25,84.6375,0],[-.7281,605.5,633.5,84.5645,0],[-.6979,605.2504,633.7499,85.0589,0],[-.6599,605.1426,633.9716,85.7214,0],[-.6198,606.1132,633.9996,86.029,0],[-.5716,607.659,633.8869,85.7127,0],[-.4913,606.9989,633.2276,84.7242,0],[-.3716,606,634.1138,83.0917,0],[-.2198,605,635.7721,80.9647,0],[-.06,604.0007,635.7721,78.688,0],[.0999,603.2272,634.1131,76.5444,0],[.2557,603.8869,633.0011,74.5138,0],[.3917,603.9996,632.2269,72.5313,0],[.4975,604.0014,632.7717,70.848,0],[.5836,604.4548,631.5438,69.746,0],[.6436,607.8855,626.8887,68.9459,0],[.6755,610.3155,622.2542,67.7056,30],[.6817,607.5441,626.9121,65.6516,30],[.6598,601.4569,638.3137,63.4383,0],[.6299,599.0262,643.9483,62.2689,0],[.5957,604.2286,634.5434,62.5234,0],[.5417,611.3155,621.5962,63.1887,0],[.4599,613.2014,620.4821,63.0027,0],[.3742,608.9986,630.3204,61.796,0],[.3044,604.3424,636.541,60.4288,0],[.2566,602.3424,638.4289,59.8199,0],[.2426,603.0025,635.7696,60.2906,0],[.2743,604.4548,630.659,61.5564,0],[.3239,608.8859,623.3438,62.8985,0],[.3557,612.4289,619.1411,63.3886,0],[.3678,611.4303,623.6842,62.506,29],[.3677,606.3417,633.3151,60.7079,41],[.3517,603.6834,637.6331,59.0362,43],[.3055,605.8866,632.2265,58.0419,44],[.2357,607.4314,628.0245,57.4762,44],[.1459,605.2272,630.8862,57.0099,45],[.0441,604.4555,632.9759,56.6932,47],[-.0438,606.8866,628.1134,56.5344,45],[-.1118,608.6579,623.911,56.2456,45],[-.178,607.8859,626.1152,55.7272,45],[-.2399,606.2269,629.5445,55.3323,45],[-.2979,605.8869,629.7728,55.3734,45],[-.3478,605,628.5682,55.684,45],[-.3878,604.1131,631,55.9224,41],[-.4158,603.7742,633.4311,56.0418,43],[-.428,602.4541,631.9989,56.1477,42],[-.434,603.8862,630.2283,56.114,42],[-.45,604.5456,630.2269,55.7097,42],[-.4659,602.3414,631.5445,55.0021,41],[-.4677,602.4544,629.66,54.269,41],[-.4538,605.4307,625.911,53.5395,41],[-.42,604.4321,628.5689,52.6826,40],[-.3861,599.9089,635.09,51.9073,40],[-.3683,601.1145,635.5434,51.6253,39],[-.3561,603.3183,632.4534,51.8624,39],[-.3623,601.2279,631.8844,52.405,34],[-.3821,600.7958,629.9784,53.2013,34],[-.4101,605.5445,621.9121,53.9699,34],[-.4421,607.089,620.5941,54.0859,34],[-.4822,602.2279,630.4311,53.5263,33],[-.534,599.0248,636.4055,53.131,33],[-.5937,602.9996,631.1124,53.4143,33],[-.6296,606.8628,626.139,53.9028,33],[-.6299,603.2262,629.2283,54.1221,32],[-.6261,600.6834,634.0876,54.4454,32],[-.638,603.0011,632.0897,55.3332,34],[-.6434,605.6579,623.9117,56.3299,36],[-.6175,605.7707,622.3665,56.5564,36],[-.5479,603.7735,630.4318,55.9339,36],[-.4704,600.5693,634.8596,55.3296,37],[-.4287,601.3414,630.7707,55.5249,37],[-.4266,604.4325,624.5679,56.5429,37],[-.4585,604.1131,621.8876,58.009,39],[-.5241,604.3407,618.889,59.5722,42],[-.6039,606.6586,616.0262,60.726,42],[-.6656,606.6579,620.799,60.8159,41],[-.7057,604.1134,631.7707,59.7562,0],[-.7278,602.2286,640.6317,58.3071,0],[-.7377,602.2283,639.3144,57.2451,0],[-.734,603.9996,632.4527,56.6667,0],[-.7161,605.659,627.8873,56.3293,0],[-.7162,605.1134,622.8876,56.1844,0],[-.7359,605.2265,617.5718,56.2001,0],[-.7437,606.5452,617.0255,56.0666,0],[-.7279,604.8862,623.8869,55.5833,0],[-.7041,602.4552,630.2014,55.1025,14],[-.6943,603.1145,630.4293,55.1977,15],[-.7022,604.7731,626.2258,56.0227,15],[-.7199,605.1127,623.0025,57.2096,0],[-.7358,605.8859,620.57,58.2396,0],[-.7357,605.7724,622.3421,58.9211,0],[-.7177,604.1141,626.6576,59.6383,0],[-.6858,603.3417,628.3169,60.9737,20],[-.6379,605,625.2269,62.9373,83],[-.582,606.6583,623.4562,64.9322,94],[-.5303,605.8862,625.1134,66.581,114],[-.4882,604.341,627.4307,68.0926,114],[-.4704,605.0011,625.7714,69.7298,111],[-.4642,605.9993,622.2279,71.3627,111],[-.4741,606.7724,620.3428,72.644,111],[-.4982,605.9996,621.2272,73.3891,119],[-.5241,605.1145,623.5452,73.7259,121],[-.564,605.2272,622.8859,73.9304,121],[-.6139,606.7724,621.3417,73.9761,111],[-.6456,606.7717,622.2301,73.4369,74],[-.6557,604.9989,625.4562,72.0535,74],[-.6462,602.8897,632.1057,70.3532,98],[-.6321,601.1379,636.9263,69.535,118],[-.6477,607.1134,620.4364,69.9951,118],[-.6473,613.7462,601.7795,70.4087,156],[-.5732,611.2017,615.6905,69.3452,297],[-.4602,602.6831,636.7221,67.1872,460],[-.3528,598.9128,641.6271,65.8013,488],[-.2989,602.1156,634.883,66.2647,460],[-.3148,606.6583,626.3421,67.8436,454],[-.3662,608.7714,620.3435,69.256,447],[-.4378,608.9986,617.3446,69.8695,352],[-.4974,608.7721,617.6842,69.6544,306],[-.5116,606.8866,623.1131,68.8618,306],[-.4939,604.3421,629.0886,68.0965,357],[-.4819,604.341,628.5448,67.9214,362],[-.472,606.5456,624.9096,68.1095,397],[-.4419,605.8855,627.2286,68.0477,421],[-.4122,604.2283,631.4296,67.8732,423],[-.3941,604.3414,631.3162,68.3209,421],[-.3878,606.7724,626.2279,69.4569,411],[-.3717,607.6565,622.7979,70.4018,321],[-.3259,605.5456,625.2286,70.5625,112],[-.2661,600.5686,629.5438,70.5099,47],[-.2243,599.3428,630.4307,71.187,47],[-.202,600.8873,627.3403,72.6932,113],[-.186,602,626.2265,74.5164,116],[-.162,603.1134,626.319,76.3812,116],[-.1441,604.8855,622.3424,78.0699,116],[-.1401,605.6579,621.0245,79.066,116],[-.1378,603.8869,626.7714,79.3102,123],[-.1259,601.5693,630.6342,79.7727,126],[-.0996,603.2269,625.1141,81.139,128],[-.0597,606.2042,620.4789,82.6176,205],[.0124,603.9989,625.7731,83.3286,222],[.1018,601.4548,629.7511,83.7029,222],[.1898,601.8876,626.1333,84.4312,220],[.2477,602.0004,628.7721,85.5693,219],[.2918,602.2276,629.7511,87.1412,219],[.334,604,623.1358,89.0716,219],[.3619,605.7728,623.5682,90.8297,228],[.3898,606.1117,627.6409,91.9579,236],[.4097,606.5441,624.4768,92.0654,244],[.3957,603.6597,630.5675,91.0573,245],[.3641,598.7972,640.0645,90.2693,316],[.3441,599.57,636.0876,91.3459,396],[.3358,604.5445,625.252,93.6025,396],[.3118,606.3176,623.0269,94.935,377],[.262,603.5675,628.6579,94.8379,376],[.2159,604.2272,631.7508,94.3089,377],[.1821,606.318,627.1368,93.528,423],[.1322,603.9996,629.9082,91.7795,423],[.0926,601.5693,638.1804,89.2858,408],[.1005,603.1127,634.4321,86.9111,396],[.1483,605.09,627.1595,84.56,396],[.1998,601.0004,633.7731,82.1537,358],[.2437,597.0237,639.0677,80.7941,308],[.2637,599.888,631.9075,80.9873,281],[.2601,602.5459,630.0216,81.7748,269],[.26,602.4523,634.2988,82.4268,269],[.2818,604.5438,628.7979,82.7142,278],[.2775,603.2038,629.1588,82.0656,285],[.2277,596.5693,643.1815,80.5622,285],[.1619,593.9107,645.5197,79.3454,214],[.0983,597.5473,637.474,79.0015,174],[.0382,598.8866,637.7738,79.2366,151],[.0042,599.5658,636.9809,79.842,150],[-.014,603.0897,630.8199,80.3023,150],[-.0399,600.4307,636.7972,79.5267,151],[-.0638,593.7972,648.4055,77.363,151],[-.0656,592.7979,648.7448,75.0202,113],[-.046,597.6593,639.4552,73.3001,61],[-.016,600.4296,633.2538,71.7872,55],[-1e-4,598.8855,636.2293,70.0114,53],[.0122,596.341,641.3183,68.1217,51],[.034,596.0011,642.1106,66.095,17],[.066,596.0011,642.6579,63.5125,8],[.0898,596.3403,640.6593,60.299,0],[.1057,598.6579,636.5711,56.7823,0],[.1039,598.4311,637.0237,53.3737,0],[.084,594.3421,644.3166,50.5146,0],[.0742,592.7976,646.7458,48.4414,0],[.0801,597.0011,639.8851,47.0694,0],[.0899,601.5427,631.9142,46.0216,0],[.0959,602.3166,631.3665,44.7854,0],[.0898,598.2269,640.4314,43.2935,0],[.078,595.4559,645.7476,42.0404,0],[.062,596.0004,642.3396,41.3814,0],[.0501,596.6604,640.6806,41.1853,0],[.0422,595.5689,642.9766,41.256,0],[.0442,598.3417,638.5445,41.5882,0],[.0622,603.5431,630.9124,42.0151,0],[.0901,605.0886,630.14,42.0777,0],[.1199,600.1127,637.7728,41.6446,0],[.146,595.5704,643.9734,41.1741,0],[.1619,595.3428,642.4296,41.0963,0],[.1781,597.8866,636.5682,41.432,0],[.192,599.7728,634.3424,42.1213,0],[.21,600.2265,634.7738,43.2993,0],[.228,601.8855,634.1145,44.8557,0],[.2398,602.5445,634.4559,46.0776,0],[.244,599.9996,638.1134,46.4612,0],[.2342,597.3424,642.4286,46.4223,0],[.2402,597.3421,642.0886,46.6749,0],[.2761,599.8866,635.2279,47.3476,0],[.3058,601.7721,630.0252,48.0064,0],[.3197,601.9986,632.1159,48.3417,0],[.3239,601.7728,635.6597,48.4717,0],[.3099,600.1138,637.2247,48.6667,0],[.2917,599.2286,639.43,49.2812,0],[.2697,600.2272,637.4314,50.6523,0],[.2156,602.6583,631.6834,52.552,0],[.14,602.6579,630.7979,54.186,0],[.0645,600.1141,635.7717,55.2376,0],[.0125,598.4562,638.9752,56.3169,0],[.0046,600.2279,634.9982,57.9714,0],[.0242,603.6579,630.4573,59.7831,0],[.0601,604.5438,629.6845,60.8168,0],[.098,601.9996,634.1134,60.8572,0],[.1322,599.3428,639.2014,60.8321,0],[.1782,599.4555,638.2028,61.7644,0],[.2501,602.7724,631.5686,63.4984,0],[.3255,604.5434,628.6856,64.9113,0],[.3773,602.7728,631.3417,65.3631,0],[.3799,599.5697,636.4282,65.469,0],[.3561,600.4559,636.7473,66.2072,0],[.3744,604.6576,628.2297,67.4433,0],[.4138,606.2028,621.9362,67.9915,0],[.4338,602.1127,629.3428,67.4176,0],[.4319,598.4573,639.5186,66.9475,0],[.4322,598.5697,638.9731,68.0521,0],[.442,602.7728,630.5689,70.5617,0],[.4559,605.5434,626.0273,72.7786,0],[.4559,604.7714,629.4559,73.321,0],[.4441,602.1134,636.2031,72.3794,0],[.4444,600.1159,637.4289,71.1757,0],[.4661,599.5697,634.111,70.6706,0],[.5041,603.1131,630.6611,70.899,0],[.5296,607.2024,625.6849,71.0834,0],[.5437,605.5438,626.0252,70.3379,0],[.5338,600.4569,633.6558,68.7503,0],[.502,599.0248,638.0645,67.4391,0],[.4761,604.7731,628.9993,67.0739,0],[.4683,609.2014,619.71,66.8537,0],[.4656,607.5434,623.0269,65.44,0],[.4661,602.341,634.2031,62.798,0],[.4357,599.3438,639.8579,60.5837,0],[.4104,599.4569,636.4275,60.3024,0],[.398,603.2276,628.0018,61.6053,0],[.406,608.5424,620.1407,62.8176,0],[.4038,609.9759,620.9135,62.5418,0],[.382,604.4537,628.8855,60.5032,0],[.364,601.57,635.8596,57.432,0],[.3541,602.8876,634.3166,54.4199,0],[.3318,603.8866,627.9078,52.2877,0],[.3081,604.2265,626.888,51.1714,0],[.282,605.7728,625.6615,50.3953,0],[.2601,605.8848,623.0237,49.0937,0],[.2398,604.7724,627.2286,47.1424,22],[.2118,602.1141,633.3166,45.3642,22],[.1599,600.3424,634.5424,44.6797,20],[.1064,601.2283,631.8855,45.0475,14],[.0783,603.8851,628.229,45.467,0],[.0802,605.4303,626.5711,45.0375,0],[.0901,602.8859,629.4552,43.8366,0],[.1019,599.4548,635.4311,42.6393,0],[.1158,599.0004,637.5448,41.9683,0],[.1136,598.6608,636.5675,41.7889,0],[.0838,596.6817,638.9993,41.9802,115],[.0319,599.0007,641.2049,42.5884,115],[-.0179,601.5441,638.4552,43.616,107],[-.0598,600.7714,638.7962,45.0969,86],[-.0957,598.1145,644.4314,47.2812,45],[-.1116,596.4552,646.3155,50.3853,43],[-.0958,597.8876,642.9993,54.247,43],[-.064,598.9986,639.4569,58.2579,36],[-.0402,599.6586,639.57,61.74,22],[-.0243,597.9996,643.8866,64.4228,0],[-.0262,596.2279,647.5434,66.4634,0],[-.0501,596.1141,647.6583,68.0999,0],[-.076,596.8862,645.3371,69.4969,0],[-.092,596.8866,643.9791,70.8004,104],[-.114,596.2262,636.6813,72.0518,163],[-.1437,596.6597,633.5714,73.0755,169],[-.1491,595.1131,635.1138,73.7531,163],[-.1031,594.1149,637.4311,74.3124,91],[.0087,594.2272,635.8859,74.9906,82],[.1601,595.7728,633.4559,75.5692,79],[.3136,595.8855,634.3421,75.6833,51],[.4392,594.9996,637.7735,75.3855,42],[.5147,593.9996,639.9989,75.0317,35],[.5148,592.888,641.8841,74.9025,32],[.4191,591.5697,642.3158,75.2429,32],[.2697,594.3414,637.6586,76.1797,12],[.1099,599.4307,630.6852,77.2183,0],[-.052,600.5427,629.139,77.4139,0],[-.22,597.8866,635.659,76.573,0],[-.388,594.5697,639.9738,75.625,0],[-.5496,595.3418,636.6575,75.3633,0],[-.6996,598.5687,630.6589,75.4166,0],[-.8132,599.1987,628.8021,75.0277,0],[-.8871,599.4,627.6,74.5127,0],[-.9052,599.6,626.4,74.9892,0],[-.8659,599.8,625.2,76.5853,0],[-.8146,600,624,77.8452,0],[-.8146,600.2,622.8,77.3437,0],[-.866,600.4,621.6,75.4048,0],[-.9074,600.6,620.4,73.7949,0],[-.9015,600.8,619.2,73.797,0],[-.8619,601,618,74.965,0],[-.8242,601.2,616.8,75.8861,0],[-.8019,601.4,615.6,75.9719,0],[-.7794,601.6,614.4,76.0165,0],[-.7152,601.8003,613.2004,76.8147,0],[-.5934,602.0896,612.1408,77.8273,0],[-.4378,602.5441,613.3655,77.7918,0],[-.272,599.659,623.8851,76.4895,0],[-.1104,594.5707,633.2893,75.4084,0],[.0376,593.9124,629.8586,76.2569,0],[.1436,600.1141,617.5689,78.8964,0],[.2222,607.201,609.1436,81.2936,0],[.3103,608.0872,610.2566,81.5546,7],[.4322,601.9993,621.4552,79.6279,120],[.5639,595.6849,635.7441,77.3055,121],[.6797,594.6845,640.1751,76.6883,123],[.7857,598.8873,630.883,78.3284,123],[.8715,602.6572,619.7983,80.9603,119],[.9215,603.6583,614.6849,83.0482,106],[.9377,602.2272,614.8869,84.1562,87],[.9399,602.2276,614.547,84.7176,84],[.94,603.7721,611.7969,84.9629,81],[.9397,603.6586,614.5689,84.7634,55],[.9296,601.2279,621.2035,84.4499,52],[.8838,600.4559,622.4279,84.8244,52],[.8161,603,618.7731,86.058,449],[.7665,605.5438,613.799,87.1988,449],[.7464,604.6576,615.0255,87.1334,454],[.7541,601.1138,623.6579,85.959,454],[.776,598.3431,629.7444,85.2052,491],[.7875,598.4559,626.0869,86.2839,491],[.7796,601.8869,615.3417,88.8319,469],[.7338,604.7707,607.0287,91.0895,455],[.668,605.5438,607.1407,91.6974,130],[.6199,602.8859,615.8876,90.7164,23],[.5695,599.3424,624.3137,89.3911,9],[.4794,598.4566,626.9738,89.1297,0],[.3478,601.1141,621.9982,90.235,0],[.2063,604.6576,616.4573,91.665,0],[.0885,605.5441,614.6849,92.1889,0],[.0043,603.1124,618.2279,91.5319,0],[-.0601,601.0018,623.4293,90.5747,0],[-.1283,599.4555,624.2006,90.6079,0],[-.2241,601.1149,618.6576,92.1025,0],[-.3318,603.8855,610.4569,94.2081,0],[-.4134,605.6579,605.9142,95.6408,0],[-.4616,604.8851,608.7976,95.8405,0],[-.4778,603.0007,617.4311,95.3102,0],[-.4821,601.3417,622.2014,95.0532,14],[-.4941,602.1141,620.8855,95.555,64],[-.518,603.7721,618.5686,96.3881,70],[-.5359,603.7728,620,97.0217,207],[-.542,602.341,621.4303,97.5795,207],[-.5521,603.1141,618.7728,98.3766,11],[-.5699,604.7721,614.6824,99.1795,11],[-.5859,604.7724,615.1152,99.5074,33],[-.5899,603.2276,616.7721,99.4275,46],[-.592,603.2276,616.7728,99.3962,52],[-.5979,604.7724,615.3417,99.4349,93],[-.5959,604.7721,616.3417,99.1246,167],[-.5798,603.1138,619.7721,98.4474,207],[-.5581,602.2283,621.5434,98.0055,207],[-.5339,603.1141,619.7707,98.2393,207],[-.516,604.8866,615.8859,98.8687,206],[-.4898,605.9993,611.1166,99.197,219],[-.4559,606.8844,608.0266,98.5776,206],[-.408,606.4318,612.6834,96.7726,147],[-.3541,602.3417,622.2014,94.4663,143],[-.3123,600.6842,625.6317,92.9919,147],[-.2844,604.1138,618.8855,92.7296,180],[-.2783,608.3162,611.1404,92.4175,189],[-.3002,607.5438,611.9124,90.6704,189],[-.3298,603.3414,619.5434,87.5273,177],[-.3539,601.4566,623.6335,84.0579,173],[-.3596,603.1138,618.1138,80.8098,154],[-.3539,605.5445,613.3655,77.3585,163],[-.332,604.7728,617.8862,73.374,163],[-.3141,602.5693,621.6338,69.1437,222],[-.3078,604.3407,615.8859,64.9332,230],[-.2897,608.2035,609.2545,60.717,245],[-.2398,606.6572,612.0245,56.6897,245],[-.1841,602.3431,621.8607,53.3723,266],[-.1423,600.911,623.5186,51.0426,271],[-.1141,605.8859,614.4566,49.452,271],[-.1001,609.9745,608.9369,48.1224,314],[-.0881,606.6576,617.3431,46.8319,324],[-.074,600.6834,628.6306,45.803,349],[-.0701,599.5707,629.4045,45.309,324],[-.07,602.8876,618.5721,45.1343,279],[-.0699,605.8834,612.6168,44.7436,74],[-.0659,607.2045,624.3229,43.8929,0],[-.0479,603.4544,633.1992,42.8582,0],[-.022,602.57,635.313,42.1042,44],[-1e-4,605.8866,631.4321,41.8067,46],[.0178,608.5445,624.0248,41.746,49],[.0241,607.9986,623.7965,41.6438,85],[.0179,607.0014,628.9759,41.5419,109],[.0281,606.4544,627.2038,41.6611,123],[.0378,608.7724,620.1382,41.9255,128],[.038,609.5445,620.911,42.0448,131],[.032,607.1138,628.0904,42.0148,134],[.0321,605.4555,629.3162,42.0946,134],[.0401,607,625.5686,42.3324,134],[.0522,608.5448,625.5689,42.542,134],[.0741,606.9996,629.4325,42.6908,184],[.1081,605.3417,629.8848,42.9297,211],[.1397,606.1141,629.112,43.2693,225],[.1617,607.7728,628.5459,43.543,227],[.1557,607.9989,625.229,43.5826,234],[.1299,607.8859,623.91,43.2888,234],[.102,606.8869,628.6586,42.7283,233],[.0801,605.3417,631.0893,42.1757,232],[.0599,606.2279,627.2262,41.8814,229],[.038,608.7721,624.4559,41.8223,229],[.0119,609.6579,625.0025,41.8187,229],[-.0143,607.9996,626.3414,41.8285,308],[-.0582,606.2272,629.9982,42.0829,312],[-.1259,605.888,633.089,42.9446,318],[-.1796,605.341,629.7707,44.5762,329],[-.1955,607,624.3417,46.6584,332],[-.1858,608.6586,621.3446,48.5098,329],[-.1599,607.9986,621.6834,49.6214,325],[-.132,606.8869,626.8851,50.0966,325],[-.1082,605.2283,630.9755,50.6299,325],[-.0861,605.3417,627.9986,51.9291,324],[-.0823,607.8859,624.5686,54.1241,324],[-.0941,609.5448,624.888,56.8551,423],[-.1202,608.1124,625.0007,59.6337,425],[-.152,607,625.3417,62.0224,427],[-.1879,605.8869,628.1138,63.8533,442],[-.2156,604.2283,631.6551,65.4996,451],[-.2216,604.3424,631.7473,67.5752,456],[-.1955,607.1131,623.0014,70.0342,456],[-.1438,610.4282,614.7104,71.8531,443],[-.0721,608.9766,619.1407,71.9651,234],[-.0084,600.7955,632.2031,70.5892,73],[.0236,597.6849,639.7455,69.2513,44],[.0278,599.8876,637.8798,69.1289,44],[.0199,601.7738,633.206,70.1609,90],[.0099,602.5665,623.9096,71.6137,92],[-.0041,606.4328,620.5693,72.6752,97],[-.0301,606.9982,621.2091,72.8589,98],[-.058,606.9979,618.2503,72.017,106],[-.0798,606.3187,623.3424,70.2441,108],[-.0957,601.4548,631.0897,68.3204,114],[-.0937,599.5704,632.6544,67.5721,108],[-.0677,602.0018,630.5434,68.6441,108],[-.026,604.9986,624.888,70.8512,108],[.0239,607.5438,619.0259,72.7933,108],[.0578,606.6579,620.6849,73.4797,166],[.082,603.2269,627.6597,72.9866,185],[.1099,601.1152,632.6569,72.1208,185],[.1359,600.2276,634.7714,71.5423,184],[.1478,600.8866,634.9993,71.3451,183]];var pl=[[92,4,-1],[260,5,1],[406,4,-1],[419,3,-1],[536,4,1],[581,5,1]];function bi(r){let e=r*30,t=Math.min(Math.floor(e),599),n=Si[t],i=Si[Math.min(599,t+1)],[s,a,o,l,c]=n.map((g,m)=>g+(e-t)*(i[m]-g)),h=5,u=0,f=0,d=0;for(let[g,m,_]of pl){let y=e-g;y>=-1e-4&&(h=m),y<=4.7&&y>=-3&&(f=_,u=.5+.5*Math.cos(Math.PI*y/(y<0?3:4.7)),d=Math.max(0,y))}let p=Mi[t].map((g,m)=>g+(e-t)*(Mi[Math.min(t+1,599)][m]-g));return{gear:h,press:u,hand:f,head:p,wheel:s,dx:a-602,dy:o-623,light:l/63,led:c}}var ds=Math.cos(.237),fs=Math.sin(.237),ml=new C(1,0,0),ps=new C(0,fs,ds),ms=new C(0,ds,-fs),gl=new C(-.518,1,-.315);function hs(r,e,t){return gl.clone().addScaledVector(ml,r).addScaledVector(ms,e).addScaledVector(ps,t)}function _l(r,e,t){return new O().makeTranslation(t).multiply(new O().makeRotationAxis(r,e)).multiply(new O().makeTranslation(t.clone().negate()))}// Per-car cabin seating adapter. All dynamic driver/wheel/paddle rig matrices
// receive the same rigid map: gloves stay attached at every wheel angle, and
// the original IK and skin weights are preserved. Windscreen/wipers untouched.
let activeCockpitVariant=null;
const cabinRigOffsets={works:[.828,0,0,0],i20:[-.018,-.024,-.014,.025],gr:[.009,.022,.010,-.032],a3:[.023,.015,-.018,.036]};
function cabinSeatingMatrix(profile){
 const fit=cabinRigOffsets[profile];if(!fit)return new O();
 const [x,y,z,pitch]=fit;return it(x,y,z).multiply(bs(-.518,1,-.315,Re(wi,pitch)));
}
function adaptCockpitPose(parts){
 if(!cabinRigOffsets[activeCockpitVariant])return parts;
 const G=cabinSeatingMatrix(activeCockpitVariant);
 for(const index of [1,2,4,5,6,7,8,9,10])parts[index]=G.clone().multiply(parts[index]);
 return parts;
}
function gs(r,e,t){let n=new C(-.518+r*.179,.409,-.306),i=hs(r*.181,-.094,.01).applyMatrix4(e),s=i.clone().sub(n),a=s.length();s.normalize();let o=.314,l=.348,c=new C(r*.524,.61,-1);c.addScaledVector(s,-c.dot(s)).normalize();let h=(o*o-l*l+a*a)/(2*a),u=n.clone().addScaledVector(s,h).addScaledVector(c,Math.sqrt(Math.max(0,o*o-h*h))),f=u.clone().sub(i).normalize(),d=ms.clone().negate().transformDirection(e),p=new Me().setFromUnitVectors(d,f),g=new O().makeRotationFromQuaternion(p).multiply(e).setPosition(0,0,0),m=u.clone().sub(n),_=e.clone().multiply(_l(ps,-r*.205*t,hs(r*.069,.048,.017)));return{shoulder:n,wrist:i,elbow:u,upperVec:m,fore:f,handFrame:g,paddle:_}}var _s=[-1,1].map(r=>gs(r,new O,0)),$p=_s.map(r=>({shoulder:r.shoulder.toArray(),wrist:r.wrist.toArray(),elbow:r.elbow.toArray(),basis:r.handFrame.elements}));function us(r,e,t){return new O().makeTranslation(t).multiply(r).multiply(new O().makeTranslation(e.clone().negate()))}function xs(r,e,t){let n=[null,null,null,null,null,null];for(let i=0;i<2;i++){let s=i?1:-1,a=_s[i],o=gs(s,r,e===s?t:0),l=new Me().setFromUnitVectors(a.upperVec.clone().normalize(),o.upperVec.clone().normalize());n[i]=o.paddle,n[2+i]=us(o.handFrame.clone().multiply(a.handFrame.clone().invert()),a.wrist,o.wrist),n[4+i]=us(new O().makeRotationFromQuaternion(l),a.shoulder,o.shoulder)}return[...n,new O]}/* INTERIOR_CAMERA */
/* Interior camera coordinates are cabin local (+Y forward, +Z up).
 * Unlike an exterior orbit, look around the eye in place and move it only
 * inside a conservative measured cabin volume. Independent from physics/IK. */
const interiorCameraLimits=Object.freeze({
 driver:Object.freeze({yaw:[-.31,.31],pitch:[-.14,.15],distance:[.85,1.15],offset:[-.072,.072],dScale:.50,zScale:.17}),
 behind:Object.freeze({yaw:[-.35,.35],pitch:[-.15,.17],distance:[.80,1.20],offset:[-.090,.090],dScale:.50,zScale:.17})
});
function normalizeInteriorCamera(view,input={}){
 const l=interiorCameraLimits[view]||interiorCameraLimits.driver;
 const bound=(x,range,def)=>Number.isFinite(x)?Math.min(range[1],Math.max(range[0],x)):def;
 return {yaw:bound(input?.yaw,l.yaw,0),pitch:bound(input?.pitch,l.pitch,0),distance:bound(input?.distance,l.distance,1),offset:bound(input?.offset,l.offset,0)};
}
function adjustInteriorCamera(view,value,x,y,dt,mode){
 const a=normalizeInteriorCamera(view,value),axis=v=>Number.isFinite(v)?Math.sign(v)*Math.max(0,(Math.min(1,Math.abs(v))-.16)/.84):0;
 x=axis(x);y=axis(y);dt=Math.max(0,Math.min(.115,Number.isFinite(dt)?dt:0));
 if(mode==="position"){a.offset+=x*.15*dt;a.distance+=y*.36*dt}
 else{a.yaw+=x*.60*dt;a.pitch-=y*.31*dt}
 return normalizeInteriorCamera(view,a);
}
function interiorCameraPose(view,eye,yaw,pitch,input){
 const l=interiorCameraLimits[view],a=normalizeInteriorCamera(view,input);
 // At default settings this is bit-for-bit the existing eye and view matrix.
 // Shift the optical centre, never alter lens FOV or chassis/driver pose.
 eye.x+=a.offset;eye.y-=(a.distance-1)*l.dScale;eye.z+=a.pitch*l.zScale;
 return {yaw:yaw+a.yaw,pitch:pitch+a.pitch};
}
/* END_INTERIOR_CAMERA */
/* PREVIEW_AUTOPILOT — menu-only driver. Uses normal pedals, steering and the
 * production simulation; no sample-by-sample position, yaw, gear or head poses.
 * The old demo's first station alone selects the scenic route segment. */
function rallyPreviewTarget(car){
 const course=car.c,grip=RallyStage.surface(course.stage,car.d).grip*RallyStage.sedan.adhesion;
 let curve=.006;
 for(let off=0;off<=Math.max(20,Math.abs(car.vel)*1.45);off+=4)
  curve=Math.max(curve,Math.abs((ie(course,car.d+off+2)[3]-ie(course,car.d+off-2)[3])/4));
 return Y(Math.sqrt(2.5*grip/curve),5.8,22);
}
function rallyPreviewInput(car){
 const here=ie(car.c,car.d),ahead=ie(car.c,car.d+Math.max(3.5,2.5+Math.abs(car.vel)*.27)),heading=here[3]+car.yaw;
 const dx=ahead[0]-here[0]-Math.cos(here[3])*car.lat,dy=ahead[1]-here[1]+Math.sin(here[3])*car.lat;
 const curvature=2*(dx*Math.cos(heading)-dy*Math.sin(heading))/Math.max(25,dx*dx+dy*dy);
 const limit=.465/(1+Math.abs(car.vel)**2*.0047),target=rallyPreviewTarget(car);
 return {turn:Y(Math.atan(curvature*2.45)/limit,-1,1),
  gas:Y((target-car.vel)*.45,0,1),brake:Y((car.vel-target)*.34,0,1),slide:0,back:0,auto:true,brakeAssist:true};
}
function rallyPreviewStart(car){
 car.d=Y(Number(car.c.demo?.[0]?.[0])||0,0,Math.max(0,car.c.length-420));
 car.vel=Math.min(14,rallyPreviewTarget(car));car.gear=car.vel*3.6>35?2:1;
 car.rev=Mt(car.vel,car.gear);
 // Keep initial pose physically on the road; all subsequent changes
 // (steering, camera, suspension, wheel spin, acceleration) come from ticks.
 cl(car,1/60);RallyStage.suspension(car,1/60);
}
/* END_PREVIEW_AUTOPILOT */
/* V52 — wheel-driven visual contamination, independent of traction/handling.
 * Integrate deposition from actual rolling/slipping tyres on grounded steps;
 * retain it while parked and store it on the replay tape. This is a bounded
 * visual state only; it never feeds a force, grip, velocity or input. */
function rallyDirtSource(car){
 if(car.c.world){const m=car.c.stage.worldMaterial||RallyWorld.materials.tarmac;return {density:m.density,snow:m.snow};}const k=car.c.stage?.typ||"fir",mat=RallyStage.surface(car.c.stage,car.d),sat=x=>Math.max(0,Math.min(1,x));
 let density={fir:.38,fin:.88,por:.86,sar:1,alp:.28,swe:.88,ger:.23,wal:1}[k]??.55;
 if(k==="por")density*=.26+.74*sat((.95-mat.grip)/.22);
 const snow=k==="swe"?1:k==="alp"?sat((.67-mat.grip)/.28):0;
 if(k==="alp")density+=.62*snow;
 if(k==="wal"&&car.d>=831&&car.d<=847)density=Math.max(density,1.1);
 return {density:Math.min(1.25,density+.32*sat(car.off||0)),snow};
}
function rallyDirtTick(car,dt){
 if(!(dt>0)||car.airborne)return;
 const m=rallyDirtSource(car),v=Math.abs(car.vel||0),lateral=Math.abs(car.side||0),clamp=x=>Math.max(0,Math.min(1,x));
 const fw=Math.abs(car.skid?.frontWheel??car.vel??0),rw=Math.abs(car.burnSpeed||car.skid?.wheel||v*(1-(car.rearLock||0)));
 const f=(fw+.42*Math.abs(fw-v)+.50*lateral)*m.density*dt;
 const r=(rw+.74*Math.abs(rw-v)+.72*lateral)*m.density*dt;
 car.dirtFront=clamp((car.dirtFront||0)+(1-(car.dirtFront||0))*f*.0025);
 car.dirtRear=clamp((car.dirtRear||0)+(1-(car.dirtRear||0))*r*.0036);
 car.dirtWake=clamp((car.dirtWake||0)+(1-(car.dirtWake||0))*(.20*f+.80*r)*.0020);
}
function rallyDirtRead(car){
 const m=rallyDirtSource(car),travel=Math.max(0,car.d||0);
 // Fixed-distance seed for menu previews starting part way along a stage or
 // diagnostic direct poses. Actual wheel deposition can exceed this floor.
 const expected=rate=>1-Math.exp(-m.density*travel*rate);
 return [Math.max(expected(.0025),car.dirtFront||0),Math.max(expected(.0036),car.dirtRear||0),Math.max(expected(.0020),car.dirtWake||0),m.snow];
}
var{sin:le,cos:vs,abs:xl,sqrt:om,PI:ys,exp:Ms}=Math,wi=new C(1,0,0),Ss=new C(0,1,0),Mn=new C(0,0,1),lm=new C,it=(r,e,t)=>new O().makeTranslation(r,e,t),Re=(r,e)=>new O().makeRotationAxis(r,e),bs=(r,e,t,n)=>it(r,e,t).multiply(n).multiply(it(-r,-e,-t)),ws=(r,e)=>new C(0,r,e).normalize(),Sn=class{constructor(e){this.c=e,this.cells=rs(e),this.reset(!0)}reset(e=!1){if(this.c.world)e=false;RallyBarriers.reset(this);this.airWorld=null,this.airV=0,this.air=0,this.bump=0,this.airborne=false,this.airTrim=0,this.lastLanding=0,Object.assign(this,yi()),this.demo=e,this.done=!1,this.running=!1,this.c.world&&RallyWorld.reset(this),e?rallyPreviewStart(this):this.tick(0,{})}change(e,t=!1){return as.call(this,e,t)}recover(){return this.c.world?RallyWorld.recover(this):os.call(this)}tick(e,t){if(this.c.world&&!this._worldInner)return RallyWorld.tick(this,e,t);if((this.demo||this.c.stage||this.airborne)&&e>1/120+1e-8){const steps=Math.ceil(e*120-1e-8);for(let k=0;k<steps&&!this.done;k++)this.tick(e/steps,t);return}if(!this.done){if(this.t+=e,this.shift=Math.max(0,this.shift-e),this.deny=Math.max(0,this.deny-e),this.crash*=Ms(-e*7),this.demo){if(this.t>=20||this.d>=this.c.length-2){this.reset(!0);return}
 if(e>0){RallyBarriers.begin(this);ls.call(this,e,rallyPreviewInput(this));if(this.done){this.reset(!0);return}}
 }else{RallyBarriers.begin(this);ls.call(this,e,t);}
 const travel=e*this.vel/.339;
 rallyDirtTick(this,e);
 this.frontSpin=(this.frontSpin-(this.skid?e*this.skid.frontWheel/.339:travel))%6.283185307179586;
 this.rearSpin=(this.rearSpin-(this.burnSpeed?e*this.burnSpeed/.339:this.skid?e*this.skid.wheel/.339:travel*(1-this.rearLock)))%6.283185307179586;
 this.rev=ne(this.rev,Math.min(8900,this.burnSpeed?Mt(this.burnSpeed,this.gear):Mt(this.vel,this.gear)+(this.shift>0&&this.dir<0?320:0)+(this.airborne?this.gas*700:0)),1-Ms(-e*20));
 this.limiting=!this.demo&&!this.done&&this.gas>.25&&this.shift<=0&&this.rev>=(this.limiting?8390:8600);
 }}frame(e,t=!1){const cinema=t==="cinematic",roof=t==="roof",chase=t==="chase"||cinema||roof;if(chase)t=false;let[n,i,s,a,o]=ie(this.c,this.d),l=ie(this.c,this.d+1.24),c=ie(this.c,this.d-1.24),h=Math.atan((l[2]-c[2])/2.48),u=this.t,f=xl(this.vel),feedback=RallyStage.roadFeelProfile(this,Math.hypot(this.vel,this.side)),d=Math.min(1,f/14)*feedback.visual,p=feedback.lift+d*(.004*le(this.d*.84)+.002*le(this.d*2.04)+.0028*le(this.d*.45))+.018*this.crash*le(u*85)+.025*(this.landingShake||0)*le(u*47),g=d*(.0024*le(49*u)+.002*le(69*u)+.0036*le(17.7*u))+.019*this.crash*le(u*71)+.022*(this.landingShake||0)*le(u*58),m=h+this.grade+this.pitch*.62+g*.6+(this.airTrim||0),_=it(n+vs(a)*this.lat,i-le(a)*this.lat,s+1.334+o*this.lat+p+this.heave+this.rough+(this.air||0)-(this.bump||0)).multiply(Re(Mn,-a-this.yaw)).multiply(Re(wi,m)).multiply(Re(Ss,-o-this.crossfall+this.roll+this.rough*.76+g*.6)).multiply(it(.137,-.43,0)),y=null,b=this.d+50,S=Math.floor(b),M=this.c.lights?ne(this.c.lights[S],this.c.lights[S+1],b-S):1,I=t?new C(-.518+.014*le(u*3)*d,.463,.026+p):new C(0,.067,.001+p*.28),w=t?this.steer*.052+g*1.2:-.035+(y?-y.dx/1420:g+.004*le(u*3.2)*d),D=t?-.179+g*1.6:-.065+(y?y.dy/1400:g*.65),icView=t?"driver":"behind",sourceRhd=activeCockpitVariant==="works"&&!chase,behindClose=(!chase&&!t)?(sourceRhd?(I.x=-.02,I.y=.06,I.z=.14+p*.28,D=-.135+g*.65):activeCockpitVariant==="gr"?(I.x=-.16,I.y=.105,I.z=.065+p*.28,D=-.137+g*.65):I.x=-.18,1):0,icPose=chase?null:interiorCameraPose(icView,(sourceRhd&&t?I.x+=.828:I.x,I),sourceRhd&&!t?-w:w,D,this.interiorSettings?.[icView]),U=it(...I.toArray()).multiply(Re(Mn,-(icPose?.yaw??w))).multiply(Re(wi,ys/2+(icPose?.pitch??D))).multiply(Re(Mn,g*.53)),J=new O,X=.043,q=t?.51:sourceRhd?.51:.466;e<1.68&&(q*=Math.min(1.68/e,1.53)),J.makePerspective(-q*e*X,q*e*X,q*X,-q*X,X,4096);let $=J.clone().multiply(U.clone().invert()),k=$.clone().multiply(_.clone().invert()),ce=bs(-.518,1,-.315,Re(ws(vs(.237),-le(.237)),this.steer+(this.rackTrim||0))),he=Y(this.steer*.8+this.slip*.29,-.43,.87),[be,Ie,Ve,we,He,qt]=y?.head??[-.517+.03*he+.0025*d*le(u*3),.395-.018*he,.004+1.36*p,-.411-.39*he-.034*d*le(u*2),-.165+this.pitch*.65+.019*le(u*4)*d,-.069+.223*he+this.roll],Pe=it(be+(activeCockpitVariant==="works"?.047:activeCockpitVariant==="i20"?-.025:-.047),Ie-.017,Ve).multiply(Re(Mn,we)).multiply(Re(wi,He)).multiply(Re(Ss,qt)),{angle:Yt,extension:Ke,rate:Zt}=this.c.stage?.rain===false?rallyWiperRest():nt(u),Kt=bs(-.072,1.546,-.329,Re(ws(.822,.57),Yt)),At=y?y.press:le(ys*Y(this.shift/.182,0,1)),Dn=adaptCockpitPose([new O,ce,Pe,Kt,...xs(ce,y?y.hand:this.dir,At),Kt.clone().multiply(it(0,-.57*Ke,.822*Ke))]),Je=I.clone().applyMatrix4(_),Rt=$.clone().invert(),Ct=Qe=>Qe.applyMatrix4($),Le=Ct(new C(0,1e3,0)),$e=Ct(new C(1e3,1e3,0)),at=($e.y-Le.y)/($e.x-Le.x),Ge=(1+Le.y-Le.x*at)*.5,It={s:this.d,t:u,stageClock:this.demo?0:Math.min(599999,Math.max(0,Math.floor((this.clock||0)*100))),gear:this.gear,rpm:this.rev,gas:this.gas,vel:f,shift:this.shift,dir:this.dir,cam:U.elements,chassis:_.elements,eye:[...Je.toArray(),f],local:[...I.toArray(),Yt],info:[u,this.d,Ge,at],ambient:this.c.stage?((this.c.stage.typ==="alp"?.37:.20)+(this.c.stage.typ==="alp"?.18:.82)*M):(y?.light??.26+.81*M),led:y?Math.min(14,Math.floor((y.led+8)/23)):Y(Math.floor((this.rev-5500)/214),0,14),press:At,rate:Zt,extension:Ke,world:k.elements,view:$.elements,inv:Rt.elements,parts:Dn.map(Qe=>Qe.elements),fp:t,drive:[Le.x*.5+.5,Le.y*.5+.5,this.steer,M],yaw:this.yaw};if(chase)RallyStage.chaseFrame(It,this,e,feedback);if(roof)roofCameraFrame(It,this,e);if(cinema)RallyStage.cinematicFrame(It,this,e);if(this.c.world){It.weather=this.c.weather;It.ambient=.27+.73*It.weather.daylight*(1-.38*It.weather.cover);}It.propRun=this._propRun||this.replayTimeline?.propRun;return Object.assign(It,cs(It,this.c,this.d,this.yaw,this.lat))}};// Centre-top windscreen action-camera, anchored to the real chassis and
// actual exterior model dimensions, including pitch, roll and jump motion.
function roofCameraFrame(frame,car,aspect){
 const model=new O().fromArray(frame.vehicle.model);
 const mount={works:[.42,1.55],a3:[.42,1.46],gr:[.60,1.50],i20:[.39,1.48]}[RallyStage.sedan.id]||[.42,1.55];
 const eye=new C(0,mount[0],mount[1]).applyMatrix4(model);
 const target=new C(0,mount[0]+8,mount[1]-1.57).applyMatrix4(model);
 const up=new C(0,0,1).transformDirection(model);
 const view=new O().lookAt(eye,target,up).setPosition(eye);
 const near=.035,q=near*.515*Math.max(1,Math.min(1.85,1.45/aspect));
 const projection=new O().makePerspective(-q*aspect,q*aspect,q,-q,near,4096);
 const vp=projection.multiply(view.clone().invert());
 frame.roof=true;frame.fp=false;frame.chase=true;
 frame.eye=[...eye.toArray(),frame.vehicle.speed];frame.world=vp.elements;
 frame.view=vp.elements;frame.inv=vp.clone().invert().elements;
 return frame;
}

/* PLAYER_RUN_TAPE */
/* Player-run recorder. Raw physics state, not the canned attract film.
 * Nothing in playback calls tick/recover/change or writes the live Sn object.
 * The compact chunked tape has a 48 MiB ceiling (roughly 30+ minutes at 120Hz).
 * It never presents a truncated run as a completed replay.
 */
const rallyReplayFields=["clock","d","lat","yaw","slip","vel","side","steer","roadWheelAngle",
 "rearLock","handPressure","brake","gas","frontSpin","rearSpin","burnSpeed","limiting","landingCount",
 "lastLanding","landingShake","dirtFront","dirtRear","dirtWake","bumpV","air","airTrim","airborne","bump","airPitch","airPitchV","airV",
 "roll","pitch","gear","shift","dir","rev","hits","crash","deny","off","heave","grade","crossfall",
 "rough","recoveries","running","done","skidWheel","skidFront","skidPresent","rackTrim"];
const rallyReplayFlags=new Set(["limiting","airborne","running","done","skidPresent"]);
const rallyReplayDiscrete=new Set(["gear","dir","hits","landingCount","recoveries",...rallyReplayFlags]);
const rallyReplayAngles=new Set(["frontSpin","rearSpin"]);
const rallyReplayStride=rallyReplayFields.length, rallyReplayChunk=1024;
const rallyReplayMaxChunks=Math.floor(48*1024*1024/(rallyReplayChunk*(16+4*rallyReplayStride)));
class RallyRunTape {
 constructor(car){
  this.course=car.c;this.propRun=car._propRun;this.carId=RallyStage.sedan.id;this.stageId=car.c.stage?.id||"fir-pass";
  this.chunks=[];this.length=0;this.duration=0;this.resultClock=0;this.resultHits=0;
  this.origin=null;this.sealed=false;this.overflow=false;this.invalid=false;
  this.pending=this.read(car);
 }
 read(car){
  const v=new Float32Array(rallyReplayStride);
  for(let j=0;j<v.length;j++){
   const name=rallyReplayFields[j];
   const x=name==="skidWheel"?car.skid?.wheel??car.vel*(1-car.rearLock):
     name==="skidFront"?car.skid?.frontWheel??car.vel:name==="skidPresent"?!!car.skid:car[name];
   v[j]=name==="roadWheelAngle"&&!Number.isFinite(x)?NaN:
     (rallyReplayFlags.has(name)?+!!x:Number.isFinite(x)?x:0);
  }
  // Retain the exact run clock at each stored timestamp (race-time rounding
  // near a hundredth must agree with the real result).
  return {t:car.t,clock:car.clock||0,v};
 }
 append(snapshot){
  const i=this.length,c=Math.floor(i/rallyReplayChunk),j=i%rallyReplayChunk;
  if(c>=rallyReplayMaxChunks){this.overflow=true;this.chunks=[];this.length=0;this.pending=null;return;}
  if(!this.chunks[c])this.chunks[c]={time:new Float64Array(rallyReplayChunk),clock:new Float64Array(rallyReplayChunk),values:new Float32Array(rallyReplayChunk*rallyReplayStride)};
  const chunk=this.chunks[c];chunk.time[j]=snapshot.t;chunk.clock[j]=snapshot.clock;chunk.values.set(snapshot.v,j*rallyReplayStride);
  this.length++;this.duration=Math.max(0,snapshot.t-this.origin);
 }
 row(i){const c=this.chunks[Math.floor(i/rallyReplayChunk)],j=i%rallyReplayChunk;return{t:c.time[j],clock:c.clock[j],v:c.values.subarray(j*rallyReplayStride,(j+1)*rallyReplayStride)};}
 timeAt(i){return this.chunks[Math.floor(i/rallyReplayChunk)].time[i%rallyReplayChunk];}
 capture(car,boundary=false){
  if(this.sealed||this.overflow||this.invalid||car.demo)return;
  if(!Number.isFinite(car.t)||!Number.isFinite(car.d)||!Number.isFinite(car.vel)){this.invalid=true;return;}
  const next=this.read(car);
  if(this.origin===null){
   // Skip indefinite parked waiting before the first driving/pre-launch
   // input. Keep the last authentic idle pose so the actual rev rise starts.
   if(!(car.running||car.gas>.12||car.burnSpeed>.01||Math.abs(car.vel)>.05||car.done)){this.pending=next;return;}
   this.origin=this.pending?.t??next.t;this.append(this.pending||next);this.pending=null;
  }
  if(this.overflow)return;
  const last=this.length?this.timeAt(this.length-1):-Infinity;
  if(next.t<last-1e-7){this.invalid=true;return;}
  if(next.t>last||boundary||car.done)this.append(next);
 }
 seal(car){
  if(this.sealed)return this.playable;
  this.capture(car,true);this.sealed=true;this.pending=null;this.completed=!!car.done;
  this.resultClock=car.clock;this.resultHits=car.hits;
  return this.playable;
 }
 get playable(){return this.sealed&&this.completed&&!this.overflow&&!this.invalid&&this.length>=2&&this.duration>0;}
 get bytes(){return this.chunks.length*rallyReplayChunk*(16+4*rallyReplayStride);}
 // Pure, O(log N) sample; a separate object for each call. Discrete events
 // use the preceding sample, not fractional gears/hit counts. Duplicate
 // timestamps intentionally preserve both sides of an explicit recovery.
 sample(seconds){
  if(!this.length||this.origin===null)return null;
  const rel=Math.min(this.duration,Math.max(0,Number.isFinite(seconds)?seconds:0)),target=this.origin+rel;
  let lo=0,hi=this.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(this.timeAt(mid)<=target+1e-8)lo=mid+1;else hi=mid;}
  const a=this.row(Math.max(0,lo-1)),b=lo<this.length?this.row(lo):a;
  const rec=rallyReplayFields.indexOf("recoveries"),discontinuity=b.v[rec]!==a.v[rec];
  const f=!discontinuity&&b.t>a.t?Math.min(1,Math.max(0,(target-a.t)/(b.t-a.t))):0;
  const out={t:target,clock:a.clock+(b.clock-a.clock)*f,demo:false};
  for(let k=0;k<rallyReplayStride;k++){
   const n=rallyReplayFields[k];if(n==="clock")continue;
   const x=a.v[k],y=b.v[k];let v=x;
   if(!rallyReplayDiscrete.has(n)&&Number.isFinite(x)&&Number.isFinite(y)){
    const delta=rallyReplayAngles.has(n)?Math.atan2(Math.sin(y-x),Math.cos(y-x)):y-x;
    v=x+delta*f;
   }
   out[n]=n==="roadWheelAngle"&&!Number.isFinite(v)?null:rallyReplayFlags.has(n)?!!v:v;
  }
  out.skid=out.skidPresent?{wheel:out.skidWheel,frontWheel:out.skidFront}:null;
  delete out.skidWheel;delete out.skidFront;delete out.skidPresent;return out;
 }
}
const rallyReplayViews=Object.freeze(["cinematic","chase","driver","behind","roof"]);
class RallyReplaySession {
 constructor(tape){
  if(!tape.playable)throw Error("No complete player run to replay");
  this.tape=tape;this.time=0;this.playing=true;this.view="cinematic";
  this.seekSerial=1;this.visualReset=true;this.audioReset=true;
  this.state=Object.create(Sn.prototype);this.state.c=tape.course;
  this.refresh();
 }
 refresh(){
  const prior=this.state.recoveries,sample=this.tape.sample(this.time);
  Object.assign(this.state,sample,{replayTime:this.time,replayDuration:this.tape.duration,
   replayTimeline:this.tape,replaySeekSerial:this.seekSerial,replaySeeking:this.visualReset});
  if(prior!==undefined&&prior!==sample.recoveries)this.resetHistory();
 }
 resetHistory(){this.seekSerial++;this.visualReset=this.audioReset=true;this.state.replaySeekSerial=this.seekSerial;this.state.replaySeeking=true;}
 seek(seconds){this.time=Math.max(0,Math.min(this.tape.duration,Number.isFinite(seconds)?seconds:0));this.resetHistory();this.refresh();if(this.time>=this.tape.duration)this.playing=false;}
 advance(dt){
  if(!this.playing||!(dt>0))return false;
  this.time=Math.min(this.tape.duration,this.time+dt);this.refresh();
  if(this.time>=this.tape.duration)this.playing=false;return true;
 }
 setView(view){
  if(!rallyReplayViews.includes(view)||view===this.view)return;
  this.view=view; // Camera selection does not change the physical timeline.
 }
 frame(aspect,settings,interior){
  this.state.chaseSettings=settings;this.state.interiorSettings=interior;const view=this.view==="driver"?true:this.view==="behind"?false:this.view;
  const frame=this.state.frame(aspect,view);
  frame.replayReset=this.visualReset;frame.replay=true;frame.replayTime=this.time;
  this.visualReset=false;this.state.replaySeeking=false;return frame;
 }
}
/* END_PLAYER_RUN_TAPE */;function Es(r,e,t){let n=new O().fromArray(r.view),i=Math.cos(.237),s=Math.sin(.237);return[-1,1].map((a,o)=>{let l=n.clone().multiply(new O().fromArray(r.parts[4+o])),c=h=>{let u=new C(-.518+a*.113,1+.045*i+h*s,-.315-.045*s+h*i).applyMatrix4(l);return[(1+u.x)*e*.5,(1-u.y)*t*.5]};return[c(.005),c(.088),a>0?"KeyE":"KeyQ"]})}function Ei(r,e,t){for(let[[n,i],[s,a],o]of r){let l=s-n,c=a-i,h=Y(((e-n)*l+(t-i)*c)/(l*l+c*c),0,1);if(Math.hypot(e-n-h*l,t-i-h*c)<Math.max(15,Math.hypot(l,c)*.5))return o}}var Ht=16384,Ti=1/60,bn=275,vl=93,Ts=.0095,yl=-.89,Ml=-.073,{sin:Fe,cos:St,sqrt:As,max:Ai,min:En,abs:pm,atan2:Sl}=Math,wn=(r,e,t)=>En(t,Ai(r,e)),Tn=class{constructor(worldWeather=!1){this.worldWeather=worldWeather,this.intensity=worldWeather?0:1,this.buffer=new Float32Array(Ht*8),this.cells=new Int32Array(bn*vl),this.links=new Int32Array(Ht),this.reset()}rand(){return(this.seed=Math.imul(1664525,this.seed)+1013904223>>>0)/4294967296}add(e,t,n,i=!1,s=!1,a=0,o=0){if(this.beads.length>=Ht)return;let l=this.rand();this.beads.push({x:e,y:t,r:n,side:i,dx:a,dy:o,trail:s,key:l,life:s?.24+l*.29:1.71+l*7.6,age:0,slip:this.rand()*.00168+.00227})}fall(e=!1){let t=this.rand()<.24,n=t?.874+this.rand()*.747:-.821+this.rand()*1.536,i=this.rand()*.763-.005,s=this.rand(),a=69e-5+.002565*s*s+97e-6*this.rand();this.add(n,i,a,t),e&&(this.beads[this.beads.length-1].age=this.rand()*2.4)}reset(e=0){this.seed=83952,this.beads=[],this.credit=0,this.t=-Math.ceil(rallyWiperPeriod/Ti)*Ti,this.prev=nt(this.t);for(let t=0;t<(this.worldWeather?0:6300);t++)this.fall(!0);for(let t=0;t<Math.ceil(rallyWiperPeriod/Ti);t++)this.update(Ti,e,0);this.t=0,this.prev=nt(0)}update(e,t,n){this.t+=e;let i=nt(this.t),s=this.prev,l=wn(t/36,0,1.56),c=l*l;for(this.credit+=(e*(1074+1637*l)*(.86+.16*Fe(this.t*1.86)+.084*Fe(this.t*5.71)))*this.intensity;this.credit>1;)this.fall(),this.credit--;let h=this.beads,u=this.cells,f=this.links;u.fill(-1);let d=0,p=h.length;for(let g=0;g<p;g++){let m=h[g];if(m.age+=e,m.age>=m.life||m.r<32e-5)continue;let _=wn((m.r-m.slip+49e-5*c)*1410,0,1),y=wn(.424*(m.r-.0024)*1e3,0,1);if(!m.trail){let b=m.side?-.354*c:(m.x*.163-n*.092)*c,S=.029*Fe(m.age*6+m.key*27+m.y*32)+.013*Fe(m.age*17+m.y*115);if(m.dx+=e*8*(_*(b+S)-m.dx),m.dy+=e*8*(_*((m.side?.01:.361)*c-.045-y*.19+.015*St(m.age*4+m.key*25))-m.dy),_>.13&&this.rand()<.2+.56*_&&this.add(m.x,m.y,m.r*(.21+.28*this.rand()),m.side,!0,m.dx*.34,m.dy*.34),m.r-=e*(43e-6+369e-6*_),m.x+=m.dx*e,m.y+=m.dy*e,m.y<-.018||m.y>.778||m.x<-.844||!m.side&&m.x>.768||m.side&&m.x<.85)continue}if(!m.side){let b=As(m.x*m.x+m.y*m.y),S=Sl(m.x,m.y);if(rallyWiperContacts(b,S,m.r,s,i)){if(!m.trail&&m.r>.00141){if(this.rand()<.044){let I=rallyWiperRubberOuter+rallyWiperExtension(S)+.009+this.rand()*.021;this.add(I*Fe(S),I*St(S),m.r*1.08,!1,!1,.016*Fe(S),.024*St(S))}else if(this.rand()<.049){let I=s.angle-Math.sign(i.rate)*.026;this.add(b*Fe(I),b*St(I),m.r*.38,!1,!0,.037*St(I),-.037*Fe(I))}}continue}}if(!m.trail&&m.r>86e-5){let b=Math.floor((m.y-Ml)/Ts)*bn+Math.floor((m.x-yl)/Ts),S=!1;for(let M=-1;M<=1&&!S;M++)for(let I=b+M*bn-1;I<=b+M*bn+1&&!S;I++)for(let w=u[I];w>=0;w=f[w]){let D=h[w],U=m.x-D.x,J=m.y-D.y,X=.89*(m.r+D.r);if(U*U+J*J>X*X)continue;let q=m.r*m.r*m.r,$=D.r*D.r*D.r,k=q/(q+$);D.x+=U*k,D.y+=J*k,D.r=En(.0054,Math.cbrt(q+$)),D.dx+=k*(m.dx-D.dx),D.dy+=k*(m.dy-D.dy),D.age*=1-.54*k,S=!0;break}if(S)continue;f[d]=u[b],u[b]=d}h[d++]=m}for(let g=p;g<h.length;g++)h[d++]=h[g];h.length=d,this.prev=i}advance(e,t,n){for((e<this.t-1e-5||e-this.t>2.2||this.first===void 0)&&(this.reset(t),this.first=!0,e>2.2&&(this.t=e-.8,this.prev=nt(this.t)));this.t+Ti<=e+1e-6;)this.update(Ti,t,n);let i=this.buffer,s=0;for(let a of this.beads){let o=wn((a.life-a.age)*3.1,0,1),l=a.trail?0:Ai(0,1-a.age*15),c=a.dx,h=a.dy,u=As(c*c+h*h),f=u>1e-4;i[s++]=a.x,i[s++]=a.y,i[s++]=a.r*(.926+.47*l)*(.83+.17*o),i[s++]=1+.21*a.key+En(2.66,u*5)+(a.trail?.58:0),i[s++]=f?c/u:Fe(a.key*12),i[s++]=f?h/u:St(a.key*12),i[s++]=o*(a.trail?.346:.845+.155*a.key),i[s++]=a.key+l*1.4}return i.subarray(0,s)}};var bl=["cabin","indices","earth","grove","plants"],wl=["course","ranges","forest","cabin","plants","grove"],An={flock:"flock.webp",forestMap:"forest.webp",trees:"boughs.webp",grit:"grit.jpg",bark:"bark.jpg",soil:"soil.jpg",asphalt:"asphalt.jpg",fibre:"fibre.jpg",leather:"leather.jpg"},Ri=[...wl.map(r=>r+".json"),...bl.map(r=>r+".raw"),...Object.values(An)];var Rs=`#version 300 es
precision highp float;
layout(location=5) in vec4 placement;
layout(location=6) in vec4 scaleRot;
layout(location=7) in vec4 tint;
layout(location=8) in vec4 bounds;
uniform mat4 vp;
uniform vec4 eye,info;
out vec3 P,C,leafNormal;
out vec2 uv;
flat out int tuft;
flat out float coverAlpha,crownRepeat,profileFade;
void main(){
 int index=int(bounds.w);
 int id=gl_VertexID,corner=id<4?id:(id==4?3:(id<7?0:id-6));
 int panel=0;
 // A large crown is drawn as small independent triangles. Two photographed
 // silhouettes retain the trunk and branches; additional inclined real-bough
 // layers occupy its interior volume instead of exposing a bare cross above.
 if(index<10){
   panel=id/6;int k=id%6;
   corner=k==0?0:k==1||k==4?1:k==2||k==3?2:3;
 }
 vec2 v=vec2(float(corner&1),float(corner>>1));
 float scale=length(scaleRot.xy);
 vec2 rootAxis=scaleRot.xy/max(scale,.001);
 vec2 delta=placement.xy-eye.xy;
 vec2 right=vec2(delta.y,-delta.x)/max(.01,length(delta));
 coverAlpha=4.*fract(bounds.w);
 leafNormal=vec3(0.,0.,1.);crownRepeat=1.;profileFade=1.;
 tuft=index==19?1:0;
 if(tuft==1){
   float z=scaleRot.z*v.y;
   // Fixed, slightly rotated clumps: the base never follows the wind.
   vec2 lean=vec2(scaleRot.y,-scaleRot.x)/max(.01,scale);
   vec2 axis=lean;
   P=placement.xyz+vec3(axis*(v.x-.5)*scale,z);
   P.xy+=vec2(1.,.32)*z*z*.044*sin(dot(placement.xy,vec2(.654,.26))+info.x*1.84+scaleRot.w);
   C=tint.rgb*(.44+.66*v.y);
   int cell=int(tint.w);
   if(scaleRot.x<.0)v.x=1.-v.x;
   uv=(vec2(cell%4,cell/4)+mix(vec2(.028,.022),vec2(.972,.978),vec2(v.x,1.-v.y)))*.25;
   gl_Position=vp*vec4(P,1.);
   return;
 }
 // A fixed layered crown fills the overhead gaps using actual alpha-cut
 // bough photographs already in the foliage atlas. The tiers and angles
 // belong to the individual root, never the viewer or a changing LOD.
 if(index<10&&panel>=2){
   tuft=2;
   float seed=fract(sin(dot(placement.xy,vec2(12.9898,78.233)))*43758.5453);
   float tier=float(panel-2), conifer=index<5?1.:0.;
   // Small branch clusters orbit around several different heights. The
   // individual leaf cards no longer span the whole crown like a pancake:
   // each represents only a local bough, leaving natural gaps and depth.
   float h=panel==2?.62:panel==3?.76:panel==4?.87:panel==5?.55:panel==6?.71:panel==7?.89:panel==8?.63:.81;
   h+=.024*sin(seed*19.7+tier*8.1);
   float spread=mix(.61+.32*sin((h-.35)*4.9),1.18-.87*h,conifer);
   spread*=.89+.18*fract(seed*7.63+tier*.374);
   float turn=tier*2.39996+seed*1.38;
   vec2 ax=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*rootAxis;
   vec2 ay=vec2(-ax.y,ax.x),q=v*2.-1.;
   float envelope=bounds.x*scale*spread;
   float radius=envelope*(.34+.09*fract(seed*13.2+tier*.59));
   vec2 shift=envelope*(.38+.08*sin(tier*3.44+seed*8.))*ax;
   float tilt=clamp((.40+.19*(1.-conifer))+.13*sin(tier*2.3),.10,
    max(.12,.80*min(h,1.-h)*bounds.y*scaleRot.z/max(.1,radius)))*(panel%2==0?1.:-1.);
   float z=(bounds.z+(h-.5)*bounds.y)*scaleRot.z;
   P=placement.xyz+vec3(shift+radius*(ax*q.x+ay*q.y*.82),z+tilt*radius*q.y);
   P.xy+=vec2(1.,.34)*.011*clamp(z,0.,7.)*sin(placement.x*.7+info.x*1.96)*scaleRot.w;
   leafNormal=normalize(vec3(-ay*tilt/.82,1.));
   // The same bough photographs used by the detailed 3-D tree meshes.
   int cell=index<5?(index+panel)%4:index==9?10+panel%2:4+(index+panel)%6;
   uv=(vec2(cell%4,cell/4)+mix(vec2(.025),vec2(.975),vec2(v.x,1.-v.y)))*.25;
   // Match the metre-scale leaf/bough size on the existing detailed
   // tree mesh instead of stretching a huge leaf across an entire crown.
   crownRepeat=clamp(radius*1.64,1.5,3.8);
   C=tint.rgb*(.51+.18*h+.07*seed);
   gl_Position=vp*vec4(P,1.);return;
 }
 // Photographic side profiles and smaller crossed plants remain fixed
 // in world space. No view-facing trunk or tree LOD transition.
 float parity=(abs(scaleRot.x)>abs(scaleRot.y))?0.:1.;
 if(index<19){
   parity=index<10?float(panel):id>=5?1.:0.;
   right=parity<.5?rootAxis:vec2(-rootAxis.y,rootAxis.x);
 }
 if(index<10){
   vec3 toEye=eye.xyz-(placement.xyz+vec3(0.,0.,bounds.z*scaleRot.z));
   float elevated=max(0.,toEye.z/max(.001,length(toEye)));
   // Edge-on sheets should become invisible before they draw a razor
   // silhouette. Facing weight is continuous, with the orthogonal profile
   // and stable spatial boughs covering the same living crown throughout.
   float facing=abs(dot(toEye.xy/max(.001,length(toEye.xy)),vec2(-right.y,right.x)));
   profileFade=(1.-.73*smoothstep(.54,.99,elevated))*smoothstep(.045,.30,facing);
 }
 // A low-cost smooth crown normal in the planted local frame, independent
 // of eye yaw or LOD. The captured side of a whole tree is not a flat
 // upward-facing piece of paper. The two crossed profiles share the zenith.
 float radial=v.x*2.-1.;
 leafNormal=normalize(vec3(right*radial*.85,.34+.86*v.y));
 index=index*2+int(parity);
 float z=(bounds.z+(v.y-.5)*bounds.y)*scaleRot.z;
 vec2 xy=right*(v.x*2.-1.)*bounds.x*scale;
 P=placement.xyz+vec3(xy,z);
 float sway=.012*sin(P.x*.7+info.x*1.96)*scaleRot.w;
 P.xy+=vec2(1.,.34)*sway*clamp(z,0.,7.);
 // Fixed to the planted root, identical across passes/LODs; never time- or camera-driven.
 float seed=fract(dot(fract(placement.xy*.071),vec2(.82317,.67423))*19.873);
 C=tint.rgb*(vec3(1.)+(seed-.5)*vec3(.166,.041,-.174));
 if((scaleRot.x+scaleRot.y<0.)!=(seed>.61))v.x=1.-v.x;
 // Insets prevent neighbouring atlas cells from bleeding into long
 // straight edges at coarser mips.
 uv=(vec2(float(index%8),float(index/8))+mix(vec2(.012),vec2(.988),v))/vec2(8.,5.);
 gl_Position=vp*vec4(P,1.);
}
`;var Cs=`#version 300 es
precision highp float;
in vec3 P,C;
in vec2 uv;
uniform vec4 eye,drive,plane;
uniform int passKind;
uniform sampler2D forestMap;
out vec4 pixel;
void main(){
 vec4 m=texture(forestMap,uv,-.43);
 if(m.a<.338)discard;
 if(passKind==2&&dot(plane.xyz,P)<plane.w-.023)discard;
 vec3 c=C*m.rgb;
 float value=dot(c,vec3(.29,.58,.13));
 c=mix(c,vec3(value),.185)*(.74+.28*drive.w)+vec3(.012,.016,.021);
 vec3 ray=P-eye.xyz;
 float d=length(ray);
 float fog=1.-exp(-.00243*d-.000094*d*d);
 vec3 haze=mix(vec3(.646,.712,.721),vec3(.684,.717,.756),smoothstep(.04,.74,ray.z/d));
 pixel=vec4(mix(c,haze,fog),passKind==1?d/(d+6.):1.);
}
`;var Ci=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 norm;
layout(location=2) in vec2 coord;
layout(location=3) in vec3 color;
layout(location=4) in float surface;
uniform mat4 vp;
uniform vec4 eye,info;
out vec3 P,N,C;
out vec2 uv;
flat out int tag;
void main(){
 P=point;N=norm;C=color;uv=coord;tag=int(surface+.5);
 if(tag==43){
   float a=info.x*.723;
   vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*coord;
   P+=norm*q.x+vec3(0.,0.,q.y);N=vec3(-norm.y,norm.x,0.);
 }
 if(tag==30){
   vec2 delta=point.xy-eye.xy;
   vec2 side=vec2(delta.y,-delta.x)/max(.01,length(delta));
   P.xy+=norm.x*side;
   P.z+=norm.y;
   N=vec3(0.,0.,1.);
 }
 gl_Position=vp*vec4(P,1.);
}
`;var Is=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 norm;
layout(location=2) in vec2 coord;
layout(location=3) in vec3 color;
layout(location=4) in float surface;
layout(location=5) in vec4 placement;
layout(location=6) in vec4 scaleRot;
layout(location=7) in vec4 tint;
uniform mat4 vp;
uniform vec4 info;
out vec3 P,N,C;
out vec2 uv;
flat out int tag;
void main(){
 mat2 rot=mat2(scaleRot.x,scaleRot.y,-scaleRot.y,scaleRot.x);
 tag=int(surface+.5);uv=coord;C=color*tint.rgb;
 float seed=fract(dot(fract(placement.xy*.071),vec2(.82317,.67423))*19.873);
 if(tag==3){
  // Mirror each complete atlas cell (including both halves of its folded card).
  // Every mesh UV sits strictly inside its 1/4 chart; never sample a neighbour.
  vec2 chart=floor(coord*4.), within=coord*4.-chart;
  if(seed>.61)within.x=1.-within.x;
  if(chart.y<.5)chart.x=mod(chart.x+floor(seed*4.),4.);
  uv=(chart+within)*.25;
  C*=vec3(1.)+(seed-.5)*vec3(.166,.041,-.174);
 }
 vec3 d=vec3(rot*point.xy,scaleRot.z*point.z);
 P=placement.xyz+d;
 float wind=.0115*(sin(P.x*.7+info.x*1.96)+.47*sin(P.y*2.1+info.x*3.64))*scaleRot.w;
 P.xy+=vec2(1.,.34)*wind*min(d.z,7.);
 N=vec3(rot*norm.xy/max(.00001,dot(scaleRot.xy,scaleRot.xy)),norm.z/max(.001,scaleRot.z));
 gl_Position=vp*vec4(P,1.);
}
`;var Ii=`#version 300 es
precision highp float;
out vec2 uv;
void main(){
 vec2 pt=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=pt;gl_Position=vec4(pt*2.-1.,0.,1.);
}
`;var Ps=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 norm;
layout(location=2) in vec2 coord;
layout(location=3) in vec3 color;
layout(location=4) in float surface;
layout(location=5) in vec4 skin;
uniform mat4 vp,model,bindPose,finger;
uniform vec4 sourceGauges;
uniform int groupID;
centroid out vec3 P,N,C,rest;
centroid out vec2 uv,occlusion;
flat out int tag;
void main(){
 mat4 M=model;
 if(groupID>=6 && groupID<=9){
   M=bindPose*(1.-skin.x)+model*skin.x;
   if(groupID<8) M=M*(1.-skin.y)+finger*skin.y;
 }
 vec3 pp=point,nn=norm;
 int material=int(surface+.5);
 if(material==38||material==39){
  vec3 pivot=material==38?vec3(0.32081552,1.33527826,-0.29831565):vec3(0.41997331,1.33296966,-0.30435133);
  vec3 axis=normalize(material==38?vec3(0.00000000,1.01186120,-0.34140072):vec3(0.00000000,1.01506440,-0.33211782));
  float frac=material==38?clamp(sourceGauges.x/8000.,0.,1.):clamp(sourceGauges.y/240.,0.,1.);
  float ang=-2.35619+4.71239*frac;float co=cos(ang),si=sin(ang);
  vec3 d=point-pivot;pp=pivot+d*co+cross(axis,d)*si+axis*dot(axis,d)*(1.-co);
  nn=norm*co+cross(axis,norm)*si+axis*dot(axis,norm)*(1.-co);
 }
 P=(M*vec4(pp,1.)).xyz;
 N=mat3(M)*nn;
 rest=point;
 C=color;
 uv=coord;
 tag=int(surface+.5);
 // Live physical stopwatch uses an integer hundredth count (MM:SS.hh).
 // Only these reserved vertices change colour; all other cabin surfaces,
 // gauges, animation groups and lighting remain untouched.
 if(material>=60&&material<=101){
  int elapsed=int(clamp(sourceGauges.z,0.,599999.));
  int idx=(material-60)/7,bar=(material-60)%7;
  int minute=elapsed/6000,second=(elapsed/100)%60,cs=elapsed%100;
  int digit=idx==0?minute/10:idx==1?minute%10:idx==2?second/10:idx==3?second%10:idx==4?cs/10:cs%10;
  const int mask[10]=int[10](119,36,93,109,46,107,123,37,127,111);
  C=(mask[digit]&(1<<bar))!=0?color:vec3(.155,.24,.42);
  tag=5;
 }
 occlusion=skin.zw;
 gl_Position=vp*vec4(P,1.);
}
`;var Ls=`#version 300 es
precision highp float;
uniform mat4 skyRay;
out vec3 ray;
void main(){
 vec2 pt=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 ray=(skyRay*vec4(pt,1.,1.)).xyz;
 gl_Position=vec4(pt,1.,1.);
}
`;var Ds=`#version 300 es
precision highp float;
layout(location=0) in vec4 drop;
layout(location=1) in vec4 flow;
out vec2 pos;
flat out vec4 motion;
void main(){
 vec2 p=vec2((gl_VertexID&1)*2-1,(gl_VertexID>>1)*2-1);
 vec2 d=flow.xy;
 vec2 v=drop.xy+(d*(p.y*drop.w)+vec2(d.y,-d.x)*p.x)*drop.z*1.16;
 pos=p*1.16;
 motion=flow;
 gl_Position=vec4((v+vec2(.89,.073))*(2./vec2(2.56,.86))-1.,0.,1.);
}
`;var Us=`#version 300 es
precision highp float;
in vec3 ray;
out vec4 pixel;
uniform sampler2D grit;
uniform vec4 info,drive;
void main(){
 vec3 r=normalize(ray);
 vec2 sky=r.xy/(abs(r.z)+.64)+info.x*vec2(.003,.0011);
 float weather=textureLod(grit,sky*.13,1.6).r;
 float layer=textureLod(grit,sky*.53,2.5).r;
 vec3 c=mix(vec3(.983,.988,.998),vec3(.648,.691,.726),smoothstep(.008,.48,max(.0,r.z)));
 c+=(weather-.42)*.106+(layer-.5)*.033;
 float mist=1.-smoothstep(-.02,.025,r.z-.018);
 c=mix(c,vec3(.756,.807,.825),mist*.62);
 pixel=vec4(c,1.);
}
`;var Ns=`#version 300 es
precision highp float;
in vec2 pos;
flat in vec4 motion;
out vec4 pixel;
void main(){
 vec2 q=pos;
 float f=motion.w*31.;
 q.x+=q.y*(.082*sin(f)+.095*cos(5.1*q.y+f));
 q.x*=1.-.142*q.y;
 q.y+=q.x*.106*sin(f+q.y*4.);
 float rr=dot(q,q);
 if(rr>=1.)discard;
 float edge=smoothstep(0.,.266,1.-rr);
 vec2 nn=mat2(motion.y,-motion.x,motion.x,motion.y)*q;
 float h=sqrt(1.-rr);
 float a=motion.z*(.6+.4*edge);
 pixel=vec4(.5+.5*a*nn,h*a,a);
}
`;var Pi=`#version 300 es
precision highp float;
in vec3 P,N,C;
in vec2 uv;
flat in int tag;
uniform sampler2D trees,grit,bark,soil;
uniform vec4 eye,info,drive,plane;
uniform int passKind;
out vec4 pixel;
void main(){
 vec3 ray=P-eye.xyz;
 float d=length(ray);
 if(passKind==2&&dot(plane.xyz,P)<plane.w-.025)discard;
 vec3 n=normalize(N);
 vec3 c=C;
 if(tag==3){
  vec4 a=texture(trees,uv,-.10);
  float alpha=a.a;
  if(alpha<.31)discard;
  // Sky fill keeps interiors cool; the warm tips come from the brush-painted
  // albedo (not screen-space noise). The single atlas sample is mip-filtered.
  float open=smoothstep(.085,.49,dot(a.rgb,vec3(.26,.60,.14)));
  float bounce=.647+.429*max(0.,n.z)+.125*n.x;
  c*=a.rgb*bounce*mix(vec3(.955,.986,1.024),vec3(1.078,1.026,.952),open);
  c+=vec3(.008,.012,.016);
 }else if(tag==4){
  vec3 tex=texture(bark,uv).rgb;
  vec3 fibre=texture(bark,uv*vec2(1.87,.72)+.11).rgb;
  float furrow=dot(tex,vec3(.28,.59,.13)),grain=dot(fibre,vec3(.28,.59,.13));
  float light=.78+.19*n.x-.09*n.y+.23*(grain-.5);
  float lichen=smoothstep(.61,.8,texture(grit,P.xz*.234-P.y*.141).r)*smoothstep(.13,.64,furrow);
  vec3 barkColour=mix(vec3(furrow),tex,.68)*vec3(1.10,1.02,.90);
  c=C*mix(barkColour,vec3(.46,.49,.34)*(.65+.45*grain),lichen*.52)*light;
  c*=.74+.41*smoothstep(.13,.65,furrow);
 }else if(tag==2){
  vec3 hue=texture(grit,P.xy*.12).rgb;
  vec3 soilTint=texture(soil,P.xy*.304).rgb;
  float s=uv.x+(hue.r-.5)*.718+(soilTint.g-.62)*.24;
  vec3 verge=vec3(.64,.559,.414)*soilTint.r;
  vec3 floorCol=vec3(.404,.313,.236)*soilTint.g;
  vec3 weeds=vec3(.32,.428,.228)*soilTint.b;
  c=mix(verge,weeds,smoothstep(.095,.495,s));
  c=mix(c,floorCol,smoothstep(.355,.684,hue.b)*smoothstep(.38,2.6,s));
  c*=(1.-.46*smoothstep(.46,4.53,s))*(.78+.54*(hue.r-.35)+.28*(hue.g-.38));
  c*=C.x*(.967+.18*n.z);
 }else if(tag==5){
  c=mix(vec3(.87,.168,.065),vec3(.81),step(.5,fract(5.*uv.x+uv.y*.4)));
 }else if(tag==6){
  c=vec3(.037+.91*mod(floor(uv.x*8.)+floor(uv.y*8.),2.));
 }else{
  c*=.769+.224*n.z+.172*n.x;
 }
 float value=dot(c,vec3(.29,.58,.13));
 c=mix(c,vec3(value),.185)*(.74+.28*drive.w)+vec3(.012,.016,.021);
 float fog=1.-exp(-.00243*d-.000094*d*d);
 float skylight=smoothstep(.04,.74,normalize(ray).z);
 vec3 haze=mix(vec3(.646,.712,.721),vec3(.684,.717,.756),skylight);
 c=mix(c,haze,fog);
 pixel=vec4(c,passKind==1?d/(d+6.):1.);
}
`;var Fs=`#version 300 es
precision highp float;
in vec3 P,N,C;
in vec2 uv;
uniform sampler2D mirrorTex,asphalt,grit,soil;
uniform mat4 mirror;
uniform vec4 eye,info,drive;
uniform int passKind;
out vec4 pixel;
float sat(float x){return clamp(x,0.,1.);}
void main(){
 vec3 ray=P-eye.xyz;
 float d=length(ray);
 vec3 n=normalize(N);
 if(n.z<0.)n=-n;
 float f=sat(1.-abs(dot(n,ray/d)));
 vec2 p=vec2(uv.x*2.32,uv.y);
 // Break up aggregate scale and damp wheel tracks in world coordinates.
 vec3 noise=texture(grit,p*vec2(.091,.033)).rgb;
 vec3 n2=texture(grit,p*vec2(.27,.115)+.23).rgb;
 vec2 loc=p*vec2(.352,.287)+.021*noise.xy;
 vec3 a=texture(asphalt,loc).rgb;
 vec3 mini=texture(asphalt,loc*2.137).rgb;
 vec2 groove=p*vec2(.351,.0116)+.004*n2.xx;
 vec3 rain=texture(grit,groove).rgb;
 float transverse=abs(uv.x-.058*(noise.b-.47)-.011*sin(uv.y*.641));
 float side=smoothstep(.946,1.052,transverse+.063*(n2.r-.5)+.134*(mini.b-.35));
 float track=1.-smoothstep(.053,.258,abs(transverse-.351+.08*(noise.x-.5)));
 float water=sat(.69*(noise.r-.5)+.294*(n2.x-.5)+.18*(n2.z-.45)+.41*(rain.r-.5)+.238*track+.275+.11*f);
 float puddle=smoothstep(.52,.716,water);
 float wet=clamp(.33+.524*water+.21*puddle+.48*(a.b-.344)+.33*(mini.b-.34),.09,.98);
 float asphaltTone=.295+(a.b-.348)*.35+(mini.b-.348)*.23+(noise.r-.49)*.079+(n2.b-.48)*.126-.043*track-.073*puddle;
 vec3 c=vec3(.959,1.,1.032)*asphaltTone;
 if(passKind==0){
  // The second camera is ray-reflected through the sloped local terrain.
  vec4 m=mirror*vec4(P,1.);
  vec2 p0=m.xy/m.w*.5+.5;
  vec2 micro=(a.xy-.5)*.37+(mini.xy-.5)*.188+(n2.gb-.5)*.094;
  float blur=.0032+(1.-puddle)*(.016+(.51-water)*.012);
  vec2 offset=micro*vec2(.46,.81)+vec2((n2.x-.5)*.047,(noise.x-.5)*.106);
  vec2 r=p0+offset*(1.-puddle*.78);
  vec2 dr=vec2(.0014,blur);
  float lod=clamp(log2(max(1.,blur*float(textureSize(mirrorTex,0).x)*.247)),.0,4.);
  vec3 env=textureLod(mirrorTex,r,lod).rgb*.28;
  env+=textureLod(mirrorTex,r-dr,lod).rgb*.21+textureLod(mirrorTex,r+dr,lod).rgb*.21;
  env+=textureLod(mirrorTex,r-dr*2.5,lod+.5).rgb*.15+textureLod(mirrorTex,r+dr*2.5,lod+.5).rgb*.15;
  float sky=dot(env,vec3(.23,.63,.14));
  float spec=clamp((.13+.53*f+.43*wet)*(.53+.56*wet),.0,.97);
  env=mix(env,vec3(sky),.654)*vec3(.946,.98,.997);
  vec3 damp=mix(c,env,spec);
  c=mix(damp+.075*wet,c,.121+.055*side);
  c+=vec3(.08,.08,.076)*smoothstep(.6,.966,sky)*wet;
 }
 float gritEdge=texture(soil,P.xy*.221).r;
 c=mix(c,vec3(.626,.546,.427)*gritEdge,side*.78);
 c*=C.r*.36+.674;
 float fog=1.-exp(-.0032*d-.000089*d*d);
 c=mix(c,vec3(.681,.737,.746),fog);
 pixel=vec4(c,passKind==1?d/(d+6.):1.);
}
`;var Os=`#version 300 es
precision highp float;
precision highp int;
centroid in vec3 P,N,C,rest;
centroid in vec2 uv,occlusion;
flat in int tag;
uniform vec4 localEye,info,drive,lighting,eye;
uniform sampler2D probe,oldProbe,cabinProbe,grit,flock,displayTex,fibre,leather,outsideTex,livery;
uniform mat4 reflectionBody,liveReflectionView;
uniform vec4 probeBlend,previousOrigin,currentOrigin;
uniform int groupID;
out vec4 pixel;
// FIR_CABIN_STAGE_PROFILE
float sat(float f){return clamp(f,0.,1.);}
float boxlight(vec2 p,float b){
 float d=max(abs(p.x),abs(p.y));
 return 1.-smoothstep(1.-b,1.+b,d);
}
// Finite reflected glints across the two panes and roll cage.
float lights(vec3 r,float size){
 vec3 axis=vec3(0.,.8218,.56985);
 vec3 pivot=vec3(-.072,1.546,-.329);
 float dist=dot(axis,pivot-P)/max(.01,dot(axis,r));
 vec3 front=P+r*dist;
 vec3 side=P+r*((-.946-P.x)/min(-.01,r.x));
 vec3 right=P+r*((.682-P.x)/max(.01,r.x));
 float y=dot(front-pivot,vec3(0.,-.56985,.8218));
 float fw=smoothstep(.02,.13,y);
 float fl=(.14*clamp(y/.72,0.,1.12)-.025)*fw;
 float baseX=(front.x+.13)/(1.+fl);
 float brow=.728-.112*pow(clamp(abs(baseX/.78),0.,1.),2.1);
 float a=boxlight(vec2(baseX/(.732-.091*y),(y-brow*.5)/(brow*.5)),size)*step(.02,dot(axis,r));
 float b=boxlight((side.yz-vec2(.585-.365*side.z,-.023))/vec2(.661-.36*side.z,.283),size)*step(.03,-r.x);
 float d=boxlight((right.yz-vec2(.585-.365*right.z,-.023))/vec2(.661-.36*right.z,.283),size)*step(.03,r.x);
 return max(a,max(b,d));
}
// Capture half-FOV includes a 6% guard band. At nonzero mip levels, keep
// the entire trilinear footprint inside the current face's tile.
vec2 probeCoord(vec3 r, float level, float facePx){
 vec3 a=abs(r);float face,major;vec2 p;
 if(a.z>max(a.x,a.y)){
  major=a.z;
  if(r.z>0.){face=4.;p=vec2(r.x,-r.y);}else{face=5.;p=r.xy;}
 }else if(a.x>a.y){
  major=a.x;
  if(r.x>0.){face=1.;p=vec2(-r.y,r.z);}else{face=3.;p=vec2(r.y,r.z);}
 }else{
  major=a.y;
  if(r.y>0.){face=0.;p=vec2(r.x,r.z);}else{face=2.;p=vec2(r.x,r.z);}
 }
 float pad=(.5*exp2(ceil(level))+.5)/facePx;
 vec2 uv=clamp(.5+p*(.471698/max(major,.0001)),vec2(pad),vec2(1.-pad));
 return vec2((face+uv.x)/6.,uv.y);
}
// Probe alpha holds compressed distance to the actual terrain/card/road.
 // Reproject each immutable colour sample to the current surface position rather
 // than letting a nearby tree drag or jump when the next snapshot is published.
vec3 sampledProbe(sampler2D tex,vec3 centre,vec3 pos,vec3 dir,float level){
 vec3 off=pos-centre;
 float a=textureLod(tex,probeCoord(dir,level,probeBlend.y),level).a;
 float radial=clamp(6.*a/max(.012,1.-a),.7,400.);
 float along=dot(off,dir);
 float t=max(.15,sqrt(max(.04,radial*radial-dot(off,off)+along*along))-along);
 vec2 at=probeCoord(off+dir*t,level,probeBlend.y);
 return textureLod(tex,at,level).rgb;
}
vec3 reflection(vec3 ray,float level){
 vec3 dir=mat3(reflectionBody)*ray;
 vec3 pos=(reflectionBody*vec4(P,1.)).xyz;
 float wetRoughness=level+probeBlend.w;
 vec3 prior=sampledProbe(oldProbe,previousOrigin.xyz,pos,dir,wetRoughness);
 vec3 next=sampledProbe(probe,currentOrigin.xyz,pos,dir,wetRoughness);
 return mix(prior,next,probeBlend.x);
}
vec3 helmetEnvironment(vec3 ray,float level){
 // Project the reflection ray into the local cabin volume. This yields
 // continuous nearby-frame/roof parallax without re-rendering at a threshold.
 vec3 side=mix(vec3(-.96,-.33,-.60),vec3(.70,1.53,.40),step(vec3(0.),ray));
 vec3 safe=mix(vec3(-1.),vec3(1.),step(vec3(0.),ray))*max(abs(ray),vec3(.0001));
 vec3 distances=(side-P)/safe;
 float hit=clamp(min(distances.x,min(distances.y,distances.z)),.04,3.);
 vec3 coated=normalize(P+hit*ray-vec3(-.518,.395,.004));
 vec4 cabin=textureLod(cabinProbe,probeCoord(coated,level,probeBlend.z),level);
 if(cabin.a>.998)return cabin.rgb;
 // The main, current-frame outside pass contains the actual wet road as well
 // as the forest. Where the ray is on-screen, reuse it (no extra scene pass).
 // Fade at the frustum border; off-screen and behind still use the closed probe.
 vec3 env=reflection(ray,level);
 vec4 clip=liveReflectionView*vec4(P+ray*16.,1.);
 if(clip.w>.12){
  vec2 screen=.5+.5*clip.xy/clip.w;
  vec2 border=min(screen,1.-screen);
  float coverage=smoothstep(.025,.14,min(border.x,border.y));
  if(coverage>.005){
   vec2 tap=(1.+level)*vec2(1./float(textureSize(outsideTex,0).x),1./float(textureSize(outsideTex,0).y));
   vec3 live=.40*texture(outsideTex,screen).rgb;
   live+=.15*(texture(outsideTex,screen+tap).rgb+texture(outsideTex,screen-tap).rgb
             +texture(outsideTex,screen+tap*vec2(1.,-1.)).rgb+texture(outsideTex,screen+tap*vec2(-1.,1.)).rgb);
   env=mix(env,live,coverage);
  }
 }
 return cabin.rgb+(1.-cabin.a)*env;
}
// Stable local paint coordinates: marks do not swim when the wheel or camera moves.
float enamelSeed(vec2 id){
 vec3 q=fract(vec3(id.xyx)*vec3(.1031,.11369,.13787));
 q+=dot(q,q.yzx+19.19);
 return fract((q.x+q.y)*q.z);
}
float enamelScratch(vec2 p,vec2 footprint){
 // One finite tapered mark in a subset of cells. Keep inside its own cell:
 // no repeated line crossing a panel, and soften with the per-pixel footprint.
 vec2 cell=vec2(.26,.22),id=floor(p/cell),q=(fract(p/cell)-.5)*cell;
 float a=enamelSeed(id+vec2(7.,2.)),b=enamelSeed(id+vec2(2.,9.));
 q-=(vec2(a,b)-.5)*cell*.24;
 vec2 axis=normalize(vec2(.22+1.7*(a-.5),1.));
 vec2 across=vec2(-axis.y,axis.x);
 float along=dot(q,axis),dist=abs(dot(q,across)+along*along*(1.5*b-.75));
 float lengthM=.043+.041*b;
 float taper=1.-smoothstep(.43,1.,abs(along)/lengthM);
 float widthM=(.0015+.0017*a)*(.48+.52*taper);
 float aa=max(.0004,.5*dot(abs(across),footprint));
 float coverage=(1.-smoothstep(max(0.,widthM-aa),widthM+aa,dist))*min(1.,widthM/aa);
 return coverage*taper*smoothstep(.31,.72,enamelSeed(id+vec2(42.,5.)));
}
// CABIN_MATERIAL_WEAR_V37 — physical scales in cabin-local metres.
// Stable on the surface even when the camera, steering or reflections move.
// Use nearest face plane on beveled hard surfaces; no screen-space wear.
vec2 cabinMaterialUV(vec3 point,vec3 normal){
 vec3 a=abs(normal);return a.y>=a.x&&a.y>=a.z?point.xz:(a.z>=a.x?point.xy:point.yz);
}
float cabinMono(vec3 v){return dot(v,vec3(.2126,.7152,.0722));}
float cabinWearMark(vec2 p,vec2 cell,float probability,float widthM){
 vec2 id=floor(p/cell),q=(fract(p/cell)-.5)*cell;
 float a=enamelSeed(id+vec2(12.1,8.3)),b=enamelSeed(id+vec2(3.7,19.4));
 q-=(vec2(a,b)-.5)*cell*.38;
 vec2 axis=normalize(vec2(.28+1.18*(a-.5),1.));
 vec2 crossAxis=vec2(-axis.y,axis.x);
 float along=dot(q,axis), across=abs(dot(q,crossAxis)+along*along*(b-.5)*3.);
 float len=min(cell.x,cell.y)*(.13+.21*b);
 float taper=1.-smoothstep(.46,1.,abs(along)/len);
 float aa=max(.00009,.65*dot(abs(crossAxis),fwidth(p)));
 float radius=widthM*(.48+.52*taper)*(.65+.68*a);
 float coverage=(1.-smoothstep(max(0.,radius-aa),radius+aa,across))*min(1.,radius/aa);
 return coverage*taper*step(1.-probability,enamelSeed(id+vec2(43.6,5.1)));
}
vec3 cabinFinish(vec2 p){
 // Actual existing fibre/grit maps sampled at two object-space scales.
 // Low-amplitude rubbed patches are distinct from the fine texture.
 float coarse=cabinMono(texture(fibre,p*1.73+vec2(.21,.31)).rgb)-.5;
 float fine=cabinMono(texture(fibre,p*5.9+vec2(.62,.19)).rgb)-.5;
 float rubbed=smoothstep(.49,.64,cabinMono(texture(grit,p*2.3+vec2(.14,.72)).rgb));
 return vec3(coarse,fine,rubbed);
}
float cabinCarbon(vec2 p){
 // Real 2x2 twill: two over, two under. 3.7 mm tow width, with sub-tow
 // highlights attenuated in the pixel footprint; no moire at wide FOV.
 vec2 q=mat2(.96,-.28,.28,.96)*p*270.;
 vec2 cell=floor(q),f=fract(q);
 float over=1.-step(2.,mod(cell.x+cell.y,4.));
 vec2 w=max(fwidth(q),vec2(.0001));
 float resolved=1.-smoothstep(.40,1.22,max(w.x,w.y));
 float crossRidge=mix(.5+.5*cos(6.2831853*(f.y-.5)),.5+.5*cos(6.2831853*(f.x-.5)),over);
 float longitudinal=mix(.5+.5*cos(6.2831853*f.x*3.),.5+.5*cos(6.2831853*f.y*3.),over);
 float strips=1.-smoothstep(.11,.39,max(w.x,w.y));
 float pattern=.31+.28*over+.28*crossRidge+.13*longitudinal*strips;
 return mix(.54,pattern,resolved);
}
// END_CABIN_MATERIAL_WEAR_V37
// V40 daylight enters from the actual three apertures in the cabin. This
// computes an illumination ratio in linear light, then returns it in the
// display space of the authored cabin finishes. The live display is emissive.
vec3 cabinIncident(vec3 n,bool isHood){
#ifdef FIR_CABIN_STAGE_LIGHT
 vec3 keyLocal=normalize(transpose(mat3(reflectionBody))*sunlight);
 vec3 wn=normalize(mat3(reflectionBody)*n);
 vec3 wp=(reflectionBody*vec4(P,1.)).xyz;
 float gate=isHood?1.:lights(keyLocal,.095);
 float incidence=max(0.,dot(n,keyLocal)),lit=0.;
 if(gate*incidence>.001)lit=gate*incidence*shelter(wp,wn);
 // Coarsely filtered radiance straight through the windscreen/side glass.
 // Interpolate exactly the two completed world probes; never mix torn faces.
 vec3 ray=normalize(mat3(reflectionBody)*vec3(n.x*.65,.82,.12+.31*max(n.z,0.)));
 vec3 local=ambientLight;
 if(probeBlend.y>=1.){
  vec2 at=probeCoord(ray,4.,probeBlend.y);
  vec3 raw=mix(textureLod(oldProbe,at,4.).rgb,textureLod(probe,at,4.).rgb,probeBlend.x);
  local=pow(max(raw,vec3(0.)),vec3(2.2));
 }
 vec3 passive=mix(vec3(luminance(local)),local,.40);
 vec3 fill=mix(vec3(luminance(ambientLight)),ambientLight,.28)*.59+passive*.67+vec3(.20);
 // A rally car's lamps face outwards. At night the instrument backlights
 // remain legible, not a spurious daytime skylight illuminating the wheel.
 if(cabinNight)fill=vec3(.020)+ambientLight*.11+passive*.24;
 vec3 lux=fill+keyLight*lit*(isHood?1.22:1.72);
 return sqrt(clamp(lux,vec3(.014),vec3(2.55)));
#else
 return vec3(1.);
#endif
}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec3 view=normalize(localEye.xyz-P),n=normalize(N);
 if(dot(view,n)<0.)n=-n;
 vec3 r=reflect(-view,n);
 float f=pow(1.-sat(dot(n,view)),4.);
 vec2 fiberUV=vec2(rest.x+.48*rest.y,rest.z-.868*rest.y);
 vec3 t=texture(fibre,fiberUV*2.2).rgb-.5;
 vec3 speck=texture(fibre,fiberUV*8.5).rgb-.5;
 float up=sat(.54+.44*n.z+.21*n.y);
 float facing=sat(dot(n,normalize(vec3(.31,.54,.85))));
 float rim=sat(dot(n,normalize(vec3(-.75,.17,.65))));
 float shine=lights(r,.33)*(.29+.71*smoothstep(-.19,.37,r.z));
 // Filter the narrow highlight by the projected normal/reflection footprint.
 float cone=clamp(.65*max(length(dFdx(r)),length(dFdy(r))),0.,.14);
 float glossy=lights(r,sqrt(.082*.082+cone*cone));
 float under=1.-smoothstep(-.64,-.25,P.z);
 float tight=occlusion.x,occ=occlusion.y;
 float ao=(.26+.74*tight)*(.47+.53*occ);
 float exposure=lighting.x;
 float topLight=smoothstep(.62,1.19,exposure);
 float narrow=pow(max(0.,1.-dot(n,view)),2.43);
 vec3 edgeTint=vec3(.75,.825,.868)*(.26+.74*topLight);
 float glancing=pow(sat(.36+n.z*.69+n.y*.51),2.45);
 vec3 glints=vec3(0.);
 float diffuse=.166+.21*up+.34*facing+.12*rim;
 diffuse*=1.-.34*under;
 vec3 c=C*diffuse;
 float spec=.013*up+.03*f+.042*shine;
 if(tag>=34&&tag<=39){
  vec3 texel=(tag==34||tag>=37)?texture(livery,uv).rgb:C;
  // V52 molded plastic: object-space 2.2 mm irregular pebble normal,
  // physically filtered pores and light satin handling wear. Atlas chart is
  // independent of the original UVs so instrument lettering stays legible.
  vec2 xy=groupID==1?rest.xz:cabinMaterialUV(rest,n);vec3 finish=cabinFinish(xy);
  vec2 guv=xy/.18,grainCoord=(vec2(1200.5,2100.5)+fract(guv)*511.)/4096.;
  vec4 grain=textureGrad(livery,grainCoord,dFdx(guv)*(511./4096.),dFdy(guv)*(511./4096.));
  float blueFabric=tag==35?smoothstep(.045,.24,texel.b-texel.r):0.;
  float textureMask=tag==34?1.-.72*smoothstep(.23,.56,max(texel.r,max(texel.g,texel.b))):1.;
  float bumpMask=textureMask*(1.-.72*blueFabric);
  vec3 tangent=normalize(cross(n,abs(n.z)>.91?vec3(1,0,0):vec3(0,0,1)));
  vec3 bitangent=normalize(cross(n,tangent));
  vec3 bent=normalize(n+(grain.r-.5)*tangent*.93*bumpMask+(grain.g-.5)*bitangent*.93*bumpMask);
  float bu=sat(.54+.44*bent.z+.21*bent.y),bf=sat(dot(bent,normalize(vec3(.31,.54,.85))));
  float br=sat(dot(bent,normalize(vec3(-.75,.17,.65))));
  float sc=cabinWearMark(xy,vec2(.15,.11),.43,.00044);
  float pat=(.92+(grain.b-.48)*.68*textureMask+.41*finish.x+.61*finish.y);
  pat=mix(pat,.76+.48*texture(flock,uv*.95).b,blueFabric);
  texel=max(texel,vec3(.058)*textureMask);
  c=texel*(.40+.44*bu+.32*bf+.15*br)*pat+vec3(.086,.090,.096)*(sc*.34+finish.z*.068)*textureMask;
  vec3 rr=reflect(-view,bent);float bumpShine=lights(rr,.26);
  glints=reflection(rr,mix(2.20,3.80,grain.a))*(.037+.085*narrow*(1.-.30*blueFabric));
  spec=(.009+.055*bumpShine*(1.-.50*grain.a))*(1.-.70*blueFabric);
  if(tag==37){c=reflection(r,1.35)*.63+vec3(.025,.027,.030);glints=vec3(0.);spec=.006;ao=1.;}
  if(tag>=38){c=max(c,vec3(.52,.12,.08));glints=vec3(0.);spec=0.;ao=1.;}
 }else if(tag>=20&&tag<34){
  int index=tag-20;
  vec3 light=index<2?vec3(.41,.99,.151):index<5?vec3(1.,.51,.091):vec3(1.,.195,.071);
  pixel=vec4(float(index)<lighting.y?light*(.6+.39*dot(view,n)):vec3(.119,.137,.126)+.024*shine,1.);
  return;
 }else if(tag==14){
  // Wet white rally enamel on stamped steel; dark vent blades remain separate.
  vec3 env=reflection(r,2.1);
  float fresnel=pow(1.-sat(dot(n,view)),2.5);
  if(C.r>.55){
   vec2 metal=rest.xy,fp=fwidth(metal);
   float dabs=texture(grit,metal*1.33+vec2(.19,.37)).r-.5;
   float peel=texture(fibre,metal*4.9).g-.5;
   float streaks=texture(grit,metal*vec2(3.1,.64)+vec2(.21,.47)).g-.5;
   float scratch=enamelScratch(metal-vec2(.03,.17),fp);
   float scars=.55*enamelScratch(metal.yx+vec2(.36,.07),fp.yx);
   // Dirt builds up on the shoulders/leading edge; enamel stays visibly white.
   float edges=smoothstep(.40,.88,abs(2.*uv.x-1.))*.55+smoothstep(.65,.99,uv.y)*.45;
   float grime=(.018+.045*edges)*(1.+1.15*dabs+.8*streaks);
   float wear=max(scratch,scars);
   vec3 base=C*(1.+.043*dabs+.036*peel)-grime*vec3(.65,.79,.92);
   base=mix(base,vec3(.54,.54,.52),.53*wear);
   c=base*(.68+.20*up+.075*facing);
   glints=env*(.031+.102*fresnel)*(1.-.51*wear);
   spec=.008+.005*up;
   exposure=clamp(exposure,.77,1.03);
  }else{
   c=C*(.48+.36*up+.12*facing);
   glints=env*(.055+.16*fresnel)*(.37+.63*up);
   spec=.008+.011*up;
   exposure=clamp(exposure,.62,1.18);
  }
  ao=1.;
 }else if(tag==7){
  vec3 hide=texture(leather,uv).rgb;
  // The inside of the thumb is reinforced in a darker grip material.
  float thumb=(1.-smoothstep(.123,.148,abs(rest.x+.518)))*smoothstep(.912,.955,rest.y);
  float panel=1.-.164*thumb;
  vec3 hand=(rest-vec3(-.518,1.,-.315))*1000.;
  float ly=.972*hand.y-.235*hand.z;
  float lz=.972*hand.z+.235*hand.y;
  float lx=abs(hand.x);
  float t1=(1.-smoothstep(144.,177.,lx))*smoothstep(32.,44.,lz)*(1.-smoothstep(64.,74.,lz));
  float thumbLine=lz-49.-.073*(lx-119.)+1.2*sin(ly*.127);
  float binding=1.-smoothstep(.21,1.35,abs(thumbLine));
  hide=mix(hide,vec3(.355,.365,.39)*(.79+.32*smoothstep(0.,8.,thumbLine)+.26*t.r),t1);
  hide+=vec3(.19,.18,.16)*binding*t1;
  float edge=pow(1.-sat(dot(n,view)),2.25);
  float ink=smoothstep(.656,.817,hide.g);
  float wrap=.141+.35*up*up+.245*rim+.225*facing;
  c=hide*(wrap+ink*.287)*panel*(.767+.246*up)*(1.+t.r*.46+speck.g*.29);
  glints=(.097+.173*topLight)*edgeTint*edge*(.43+facing)+.086*glancing*edgeTint;
  spec=(.011+.09*edge)*(.31+.59*up)+.026*shine;
 }else if(tag==8||tag==10){
  c=C*(.224+.358*up+.25*facing+.161*rim)*(.871+t.r*.49+t.g*.36+speck.r*.23);
  glints=.052*edgeTint*(glancing+.69*up*narrow);
  spec=(.008+.039*f+.026*shine)*(.37+.63*up);
 }else if(tag==0&&groupID==0){
  // Powder-coated inner dash/door substrates: dry fine grain, no plastic shine.
  vec2 p=cabinMaterialUV(rest,n);vec3 finish=cabinFinish(p);
  float scratches=cabinWearMark(p,vec2(.13,.11),.50,.00054);
  float rub=.045*finish.z+.35*scratches;
  c=C*(.205+.30*up+.28*facing+.12*rim)*(1.+.94*finish.x+1.24*finish.y)+vec3(.060,.064,.068)*(rub+.22*finish.x+.19*finish.y);
  glints=.024*edgeTint*(glancing+.55*narrow)*(1.+.25*finish.z);
  spec=(.008+.018*f+.018*shine)*(1.+.48*finish.y);
 }else if(tag==15){
  // Genuine low-poly sourced trim receives the same photographic material detail
  // as the original cabin: stable object-space textured micro-normal and grain.
  vec3 grain=texture(flock,uv*.80,-.26).rgb;vec3 tangent=normalize(cross(n,abs(n.z)>.92?vec3(1.,0.,0.):vec3(0.,0.,1.)));
  vec3 bitangent=normalize(cross(n,tangent));vec3 bent=normalize(n+(grain.r-.5)*tangent*.30+(grain.g-.5)*bitangent*.28);
  float lobe=.17+.44*sat(.5+.5*bent.z)+.21*facing+.11*rim;
  c=C*lobe*(.87+.42*grain.b+.16*t.g+.12*speck.r);
  vec2 p=cabinMaterialUV(rest,n);vec3 finish=cabinFinish(p);
  float sc=cabinWearMark(p,vec2(.17,.19),.39,.00035);
  c=c*(1.+.34*finish.x+.53*finish.y)+vec3(.060,.064,.066)*(sc*.15+finish.z*.030);
  glints=reflection(r,3.35)*(.024+.049*narrow)*(.55+.45*up);spec=.006+.012*shine;
 }else if(tag==16){
  // Painted cage tubing: enamel, slight orange peel, stable tiny abrasions.
  vec3 env=reflection(r,2.2);float sc=enamelScratch(rest.xy,fwidth(rest.xy))*.53;
  c=mix(C*(.39+.40*up+.16*facing),vec3(.33,.35,.36),sc)*(.95+.10*t.r);
  glints=env*(.084+.245*narrow)*(.72+.28*shine);spec=.026+.085*shine;
 }else if(tag==17){
  // Woven carbon laminate with actual tow-scale 2x2 twill and satin resin.
  vec2 p=cabinMaterialUV(rest,n);vec3 finish=cabinFinish(p);float fabric=cabinCarbon(p);
  float scratch=cabinWearMark(p,vec2(.105,.093),.53,.00047);
  float crossScratch=cabinWearMark(p.yx+vec2(.037,.081),vec2(.16,.12),.32,.00032);
  // Handling polishes the raised bevels very slightly, rather than making
  // the whole trim dirty. Thin crossed scratches are in the resin, not paint.
  float microRub=.043*finish.z*(.58+.42*(1.-abs(n.y)));
  float contactMark=cabinWearMark(p+vec2(.033,.121),vec2(.24,.17),.57,.00095);
  float edgeRub=(1.-abs(n.y))*.032*smoothstep(.36,.72,cabinMono(texture(grit,p*4.8+vec2(.5,.21)).rgb));
  vec3 carbon=C*(.33+.44*up+.19*facing+.10*rim)*(.55+.85*fabric+.42*finish.x+.44*finish.y);
  c=carbon+vec3(.102,.107,.112)*(microRub+edgeRub+.46*scratch+.25*crossScratch+.42*contactMark);
  glints=reflection(r,3.15)*(.034+.091*narrow)*(.70+.30*shine)*(.76+.45*fabric);
  spec=(.008+.025*shine)*(.63+.77*fabric);
 }else if(tag==13){
  vec3 suede=texture(flock,uv,-.35).rgb;
  vec3 axis=normalize(vec3(1.,-.446*(P.x+.133),-.074*(P.x+.133)));
  vec3 vertical=normalize(cross(n,axis));
  vec3 bent=normalize(n+(suede.r-.5)*axis*.73+(suede.g-.5)*vertical*.67);
  float grain=suede.b-.494;
  float roll=smoothstep(-.17,.93,bent.z+.18*bent.y);
  float weft=.50+.48*dot(bent,normalize(vec3(.43,.18,.93)));
  float wear=smoothstep(.619,.856,suede.b);
  float fuzz=pow(1.-sat(dot(bent,view)),2.13);
  float skyBand=.8+.2*cos(5.36*P.x+.72);
  float x=uv.y+.74;
  float band=exp(-pow(abs(x-1.324)*34.,2.));
  float radius=exp(-pow(abs(x-1.168)*38.,2.));
  float tone=(.089+.548*roll+.097*weft+.087*facing)*(1.+grain*.931+t.g*.196+speck.g*.114);
  tone*=.91+.13*skyBand-.188*band;
  c=C*tone+vec3(.071,.071,.068)*wear*(.685+.63*radius);
  glints=vec3(.081,.086,.093)*fuzz*(.37+.78*roll)*(.79+grain*1.231);
  glints+=.026*edgeTint*radius*(.45+grain);
  spec=.005*up+.014*shine+.034*radius*wear;
 }else if(tag==9||tag==4){
  c=C*(.129+.38*up+.21*facing+.153*rim)*(.916+t.g*.64+speck.g*.44);
  glints=.061*edgeTint*glancing*narrow;
  spec=.024*up+.018*shine+.034*f;
 }else if(tag==11){
  c=C*(.216+.384*up+.207*facing+.16*rim)*(.77+t.r*.54+t.g*.34+speck.r*.35);
  spec=(.009*up+.062*f+.167*shine)*(.51+.47*up)*(1.+t.b*.27);
  glints=(.133*glossy+.064*narrow)*reflection(r,2.8);
  if(groupID==0){
   // Satin machined hardware: directional fine brush marks, worn contact spots.
   vec2 p=cabinMaterialUV(rest,n);vec3 finish=cabinFinish(p);
   float brush=cabinMono(texture(fibre,p*vec2(1.1,18.)+vec2(.2,.34)).rgb)-.5;
   float sc=cabinWearMark(p,vec2(.12,.10),.60,.00034);
   c=c*(1.+.70*brush+.41*finish.y)+vec3(.16,.17,.18)*sc*.19;
   spec*=.80+.38*finish.y+.22*finish.z;glints*=.85;
  }
 }else if(tag==12){
  c=C*(.15+.18*up+.108*facing+.08*rim+.12*shine)*(.86+speck.b*.186);
  spec=.006*up+(.11*shine+.075*f)*(.18+.82*up*up);
  if(groupID==0){
   // Injection-moulded vents and bezels: stipple and soft wear rather than flat plastic.
   vec2 p=cabinMaterialUV(rest,n);vec3 finish=cabinFinish(p);
   float sc=cabinWearMark(p,vec2(.10,.08),.43,.00038);
   c=c*(1.+1.03*finish.x+1.35*finish.y)+vec3(.090,.095,.100)*(.038*finish.z+.28*sc+.08*finish.y);
   spec*=.62+.45*finish.z+.35*finish.y;
  }
 }else if(tag==1){
  c=C*(.117+.129*up+.08*facing+.047*rim+.27*shine);
  spec=.021*up+.187*shine+.036*f+.052*glossy;
  glints=reflection(r,1.95)*(.476*glossy+.215*shine);
 }else if(groupID==2 && tag==3){
  // Conductive visor coating over a dark lining. The reflected road/trees/sky
  // and roof/trim are scene captures; no painted-on skylight band or window mask.
  float grazing=pow(1.-sat(dot(n,view)),5.);
  float layer=.70+.26*grazing;
  vec3 backing=mix(vec3(.020,.028,.032),vec3(.052,.062,.064),sat(C.b));
  vec3 scene=helmetEnvironment(r,.92+.28*(1.-grazing));
  c=mix(backing,scene*vec3(.943,.977,.992),layer);
  spec=0.;glints=vec3(0.);ao=1.;exposure=.99;
 }else if(groupID==2 && tag==2){
  // Clearcoat changes with angle without replacing the helmet's paint/livery.
  float coat=.105+.43*pow(1.-sat(dot(n,view)),4.5);
  vec3 paint=C*(.26+.35*up+.12*facing+.10*rim);
  c=mix(paint,helmetEnvironment(r,1.35),coat);
  spec=.004*up;glints=vec3(0.);ao=mix(ao,1.,coat);
 }else if(tag==2||tag==3){
  float window=lights(r,.047);
  vec3 env=reflection(r,1.81);
  c=C*(.161+.154*up+.118*facing+.077*rim+.141*shine);
  glints=env*(.346+.352*f)*window+.039*edgeTint*narrow;
  spec=.009*up+.012*shine;
 }else if(tag==5){c=C*.96;spec=0.;ao=1.;}
 else if(tag==6){c=texture(displayTex,uv).rgb*(.89+lighting.x*.1)+.041*pow(1.-uv.y,2.);spec=glossy*.047;ao=1.;}
 if(tag!=5&&tag!=6){
  bool visor=groupID==2&&tag==3;
  vec3 incidentScale=visor?vec3(1.):cabinIncident(n,tag==14);
  // Actual capture radiance on the visor must not be lit twice. Nonmetal
  // materials keep their V37 grain, twill, wear and skinning with physical
  // aperture lighting and a small stage-relative black level instead of grey.
  c=((c+spec*vec3(.98,.99,1.))*incidentScale+glints*mix(incidentScale,vec3(1.),.33))*ao*exposure;
  if(!visor)c+=vec3(.006)*incidentScale;
  if(groupID==0&&(tag==13||tag==15||tag==16||tag==17)){
   float aperture=max(.22,smoothstep(-.50,.15,n.z+.30*abs(n.y)));
   c+=C*(.028+.042*aperture)*mix(vec3(.60,.66,.77),vec3(.95,.97,1.),topLight);
  }
 }
 c+=(hash(gl_FragCoord.xy)-.5)*.009;
 pixel=vec4(c,1.);
}
`;var cabinCaptureFS=`#version 300 es
precision highp float;
precision highp int;
centroid in vec3 P,N,C;
centroid in vec2 uv,occlusion;
flat in int tag;
uniform sampler2D flock,displayTex,livery;
out vec4 pixel;
void main(){
 vec3 n=normalize(N);
 float sky=clamp(.46+.48*n.z+.09*n.y,0.,1.);
 float ao=(.34+.66*occlusion.x)*(.53+.47*occlusion.y);
 vec3 paint=C*(.26+.46*sky)*ao;
 if(tag==13){paint=C*(.28+.49*sky)*(.8+.36*texture(flock,uv).b)*ao;}
 if(tag==14){paint=C*(.68+.19*sky);}
 if(tag==15||tag==17)paint=C*(.25+.49*sky)*(.77+.39*texture(flock,uv).b)*ao;
 if(tag==16)paint=C*(.40+.43*sky)*ao;
 if(tag==6){paint=texture(displayTex,uv).rgb*.73;}
 if(tag>=20&&tag<34){paint=vec3(.07,.08,.063);}
 if(tag>=34&&tag<=39){paint=((tag==34||tag>=37)?texture(livery,uv).rgb:C)*(.32+.52*sky)*ao;}
 pixel=vec4(paint+vec3(.009,.010,.012),1.);
}`;
var Bs=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D outsideTex,grit,drops,wiperTex;
uniform mat4 inv,vp;
uniform vec4 info,eye,localEye,drive,lighting;
out vec4 pixel;
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float sat(float a){return clamp(a,0.,1.);}
const vec3 O=vec3(-.072,1.546,-.329);
const vec3 V=vec3(0.,-.56997,.82196),N=vec3(0.,.82196,.56997);
// In sync with the physical pantograph and rain-particle contact envelope.
float wiperSoftMin(float a,float b,float k){
 float h=max(k-abs(a-b),0.)/k;
 return min(a,b)-.25*k*h*h;
}
float wiperExtension(float a){
 float s=sin(a),cs=cos(a);
 float header=(.695-.115*s*s)/max(.001,cs);
 float pillar=(s<0.?.755:.636)/max(.001,abs(s));
 return wiperSoftMin(wiperSoftMin(header,pillar,.035),.804,.026)-.626;
}
vec2 project(vec2 p){
 vec4 q=vp*vec4(O+vec3(p.x,0.,0.)+V*p.y,1.);
 return .5+.5*q.xy/q.w;
}
vec3 windRadiance(sampler2D source,vec2 p){return texture(source,p).rgb;}
void main(){
 vec4 back=inv*vec4(uv*2.-1.,.1,1.);
 vec3 ray=normalize(back.xyz/back.w-localEye.xyz);
 vec3 hit=localEye.xyz-O+ray*(dot(N,O-localEye.xyz)/max(.012,dot(N,ray)));
 vec2 w=vec2(hit.x,dot(V,hit));
 float paneW=smoothstep(.02,.13,w.y);
 float flare=(.14*clamp(w.y/.72,0.,1.12)-.025)*paneW;
 float baseX=(w.x+.058)/(1.+flare)-.058;
 float x=(baseX+.058)/(1.-.15*w.y);
 float arch=.728-.112*pow(clamp(abs((baseX+.058)/.78),0.,1.),2.1);
 bool side=abs(x)>.763;
 vec2 rainCoord=w;
 if(side){
   vec3 pane=localEye.xyz+ray*(((ray.x<0.?-.946:.681)-localEye.x)/ray.x);
   rainCoord=vec2(.878+.465*pane.y,.376+pane.z);
 }
 vec2 q=uv-drive.xy;
 float speed=clamp(eye.w*.00192,0.,.08)*smoothstep(.055,.6,length(q));
 vec2 extent=q*speed;
 extent.y*=.615;
 float jitter=hash(gl_FragCoord.xy);
 float t=info.x;
 float a=atan(w.x,w.y),len=length(w);
 float extra=wiperExtension(a);
 float angular=smoothstep(-1.609,-1.593,a)*(1.-smoothstep(1.54,1.556,a));
 float inside=angular*(1.-smoothstep(.619,.626,len-extra))*smoothstep(.100,.109,len-extra);
 if(side)inside=0.;
 float phase=t/1.78;
 float v=acos(clamp(1.-2.*(a+1.600)/3.147,-1.,1.))*.159154943;
 float age=min(fract(phase-v),fract(phase+v))*1.78;
 float fresh=exp(-age*3.51)*inside;
 float scratches=texture(grit,vec2(len*2.265,a*.055+t*.004)).g-.5;
 float wipe=texture(grit,vec2(len*.743,a*.313)).r-.46;
 // Persistent water line outside the rubber arc, fed by each pass.
 float ridge=len-extra-.628-.010*wipe-.0015*sin(a*57.);
 float globs=texture(grit,vec2(len*.65,a*1.732+t*.081)).r;
 float fringe=smoothstep(.446,.624,globs)*(1.-smoothstep(.001,.0038,abs(ridge)))*smoothstep(-.22,.12,wipe+.39*scratches)*angular*(side?0.:1.);
 vec4 bead=texture(drops,(rainCoord+vec2(.89,.073))/vec2(2.56,.86));
 vec2 nn=bead.rg*2.-1.;
 vec2 streak=(vec2(w.x,w.y)*scratches+vec2(.0009,.0004)*wipe)*fresh*.0049;
 float amount=sat(bead.a);
 vec2 offset=streak-fringe*vec2(.003,.007)*sign(ridge);
 vec2 center=uv+offset;
 // Radial shutter, shorter at the point the road disappears.
 vec3 raw=windRadiance(outsideTex,center);
 vec3 blur=vec3(.0);
 // A projected shutter footprint below one eighth of a pixel is already
 // integrated by bilinear sampling; skip indistinguishable duplicate taps.
 if(length(extent*vec2(textureSize(outsideTex,0)))<.125)blur=raw*7.;
 else for(int i=0;i<7;i++)blur+=windRadiance(outsideTex,center+(float(i)-3.5+jitter)*(extent/7.));
 vec3 c=mix(raw,blur/7.,.754);
#ifdef RALLY_HDR
 c=pow(max(c,vec3(0.)),vec3(1./2.2));
#endif
 float sky=smoothstep(.732,.969,c.b)*smoothstep(.051,.39,uv.y-info.z);
 c*=1.-.124*sky;
 c=c*.947+vec3(.016,.018,.018);
 float glow=exp(-length(q*vec2(3.88,2.17))*3.);
 c+=vec3(.061,.061,.063)*glow;
 c+=vec3(.065,.071,.074)*(.325+scratches*.57+wipe*.38)*fresh;
 c+=.021*(1.-inside)+.017*scratches;
 if(side)c=c*.651+vec3(.007,.009,.012);
 // Shutter integration of the moving 3D wiper and telescoping link.
 if(!side&&abs(a-localEye.w)<.56&&len<.858){
  float h=lighting.z*.0068;
  vec2 flow=project(w+vec2(w.y,-w.x)*h)-uv;
  vec4 blade=vec4(0.);
  for(int i=0;i<11;i++)blade+=texture(wiperTex,uv+flow*(float(i)-5.)*.094);
  blade/=11.;
  c=c*(1.-blade.a*.959)+blade.rgb*.875;
 }
 // Each drop works as a tiny lens, with a dark upper meniscus and a bright
 // lower caustic sampled from the current scene. Highlights come and go in shade.
 if(amount>.024||fringe>.06){
  vec3 env=texture(outsideTex,center-vec2(.042,.092)*nn-vec2(.0,.007)).rgb;
  vec3 caustic=texture(outsideTex,center+vec2(.006,.132)).rgb;
  float shine=sat(.687+.462*lighting.x);
  float lip=1.-smoothstep(.08,.672,length(vec2(nn.x+.12,nn.y+.39)));
  vec3 wet=env*(.522+.26*bead.b)+.123*caustic;
  wet+=vec3(.86,.884,.906)*shine*lip;
  wet+=vec3(.273,.28,.281)*max(0.,.21-nn.y);
  wet-=vec3(.186)*smoothstep(.173,.61,nn.y);
  c=mix(c,wet,.838*amount);
  c+=vec3(.228,.254,.277)*fringe*(.56+.44*sign(ridge));
 }
 // A thin ceramic dot border at the top and the two tapered pillars.
 if(!side){
  float edge=min(.733-abs(x),arch-w.y);
  float dots=1.-smoothstep(.08,.46,length(fract(w*234.)-.5));
  c*=1.-.84*dots*(1.-smoothstep(-.002,.014,edge));
 }
 pixel=vec4(c,1.);
}
`;var zs=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D frameTex;
uniform vec4 info;
uniform vec4 photoOptics;
out vec4 pixel;
// Small camera exposure correction in display space, followed by a hue-preserving
// highlight shoulder. The actual geometry/material lighting is upstream.
vec3 photoGrade(vec3 rgb,float gain){
 vec3 c=max(rgb,vec3(0.))*gain;
 float peak=max(c.r,max(c.g,c.b));
 if(peak>.94){
  float shoulder=.94+.06*(1.-exp(-(peak-.94)/.06));
  c*=shoulder/max(peak,.001);
 }
 return c;
}

float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec2 texel=1./vec2(textureSize(frameTex,0));
 vec2 s=(uv-.5);
 vec2 spread=texel*.586;
 vec3 raw=texture(frameTex,uv).rgb;
 vec3 c=.618*raw;
 vec3 a=texture(frameTex,uv+spread).rgb,b=texture(frameTex,uv-spread).rgb;
 vec3 d=texture(frameTex,uv+spread*vec2(1.,-1.)).rgb,e=texture(frameTex,uv+spread*vec2(-1.,1.)).rgb;
 c+=(a+b+d+e)*.0955;
 vec3 halo=textureLod(frameTex,uv,3.1).rgb;
 vec3 wide=textureLod(frameTex,uv,5.0).rgb;
 c+=(photoOptics.y>.5?.09:.052)*max(halo-.72,0.)+.034*max(wide-.74,0.);
 c*=1.029-.245*dot(s,s);
 c=photoGrade(c,photoOptics.x);
 c+=(hash(gl_FragCoord.xy+fract(info.x)*173.)-.5)*.009;
 pixel=vec4(c,1.);
}
`;async function ks(r){if(globalThis.BUNDLE&&BUNDLE[r]!=null){let t=atob(BUNDLE[r]),n=new Uint8Array(t.length);for(let i=0;i<t.length;i++)n[i]=t.charCodeAt(i);return delete BUNDLE[r],new Response(n)}const leaves={"boughs.webp":"boughs-dea4e9154d3b3abd.webp","forest.webp":"forest-1a4442b48fcb6e5b.webp"};let e=await fetch("assets/"+(leaves[r]||r)+(leaves[r]?"":"?b=5"));if(!e.ok)throw Error(r+" could not load");return e}async function kl(r){
 if(r===RallyStage.sedan.file){
  const compressed=await (await ks(r)).arrayBuffer();
  if(globalThis.crypto?.subtle){
   const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",compressed));
   if(Array.from(digest,x=>x.toString(16).padStart(2,"0")).join("")!==RallyStage.sedan.sha256)throw Error("Car model failed its integrity check");
  }
  return new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
 }
 if(r.endsWith(".raw")){let n=(await ks(r+".gz")).body.pipeThrough(new DecompressionStream("gzip"));return new Response(n).arrayBuffer()}let e=await ks(r);return r.endsWith(".json")?e.json():createImageBitmap(await e.blob(),{premultiplyAlpha:"none",colorSpaceConversion:"none"})}function checkCockpitMesh(vertices,indices,groups){
 if(vertices.byteLength%64||indices.byteLength%4||groups.length!==12)throw Error("Cockpit mesh size is invalid");
 const n=vertices.byteLength/64, ix=new Uint32Array(indices);
 if(groups.some(x=>!Number.isSafeInteger(x)||x<=0||x%3)||groups.reduce((a,b)=>a+b,0)!==ix.length)throw Error("Cockpit mesh index counts do not match");
 for(let i=0;i<ix.length;i++)if(ix[i]>=n)throw Error("Cockpit mesh index out of range");
 // The shader skins groups 6–9; unrelated vertices must never enter them.
 const v=new Float32Array(vertices);
 let offset=0;
 for(let group=0;group<groups.length;group++){
  const end=offset+groups[group];
  if(group>=6&&group<=9){const expected=group<8?7:8;
   for(let k=offset;k<end;k++)if(v[ix[k]*16+11]!==expected)throw Error("Cockpit mesh skinned group contains incompatible vertices");
  }
  if(group===1)for(let k=offset;k<end;k++)if(v[ix[k]*16+11]===14)throw Error("Cockpit mesh body geometry entered the steering wheel");
  offset=end;
 }
 return {"cabin.raw":vertices,"indices.raw":indices,"cabin.json":groups}
}
function parseCockpitPack(buf){
 if(buf.byteLength<72)throw Error("Cockpit mesh size is invalid");
 const view=new DataView(buf),magic=String.fromCharCode(...new Uint8Array(buf,0,8));
 if(magic!=="FIRCOCK6"||view.getUint32(8,true)!==6||view.getUint32(20,true)!==12)throw Error("Cockpit mesh version is invalid");
 const nv=view.getUint32(12,true),ni=view.getUint32(16,true),vEnd=72+nv*64,end=vEnd+ni*4;
 if(end!==buf.byteLength)throw Error("Cockpit mesh size does not match header");
 const groups=Array.from({length:12},(_,i)=>view.getUint32(24+4*i,true));
 return checkCockpitMesh(buf.slice(72,vEnd),buf.slice(vEnd,end),groups);
}
const cockpitVariants={"i20":{"file":"cabin-variant-i20-00dc0992d1490fbe.bin.gz","sha256":"00dc0992d1490fbe041bdcad7ed02ba99100083ee1c6023845a92ae8b3645215","vertices":8198,"triangles":5473,"bytes":101212},"gr":{"file":"cabin-variant-gr-132a3af31f8d679c.bin.gz","sha256":"132a3af31f8d679cc8b1a54b19c21b0aec977430e1a72be361bf4c76bdc19fe6","vertices":10982,"triangles":8782,"bytes":171890},"a3":{"file":"cabin-variant-a3-c816afb9717732f9.bin.gz","sha256":"c816afb9717732f930111817ee97dd2e0d7d3faf86471865463930539ced3903","vertices":17798,"triangles":18559,"bytes":385217},"works":{"file":"cabin-variant-works22b-22a72c4942deff44.bin.gz","sha256":"22a72c4942deff4444b045d3d23ad8cbc98dbb5ebb069e18c69c56104ca1925e","vertices":22835,"triangles":29490,"bytes":575118}};
function parseCockpitVariant(buf,id){
 const d=cockpitVariants[id];if(!d||buf.byteLength<24)throw Error("Invalid cockpit addendum header");
 const dv=new DataView(buf),magic=String.fromCharCode(...new Uint8Array(buf,0,8));
 const n=dv.getUint32(12,true),counts=[dv.getUint32(16,true),dv.getUint32(20,true)],sum=counts[0]+counts[1],end=24+64*n;
 if(magic!=="FIRCAV34"||dv.getUint32(8,true)!==1||n!==d.vertices||sum!==d.triangles*3||counts.some(v=>v%3)||!counts[0]||end+4*sum!==buf.byteLength)throw Error("Invalid cockpit addendum size");
 const vertices=new Float32Array(buf.slice(24,end)),indices=new Uint32Array(buf.slice(end));
 for(const f of vertices)if(!Number.isFinite(f))throw Error("Invalid cockpit addendum vertex");
 for(let k=0;k<indices.length;k++){
  const i=indices[k];if(i>=n)throw Error("Invalid cockpit addendum index");
  const tag=vertices[i*16+11];if(!(id==="works"?[34,35,36,37,38,39].includes(tag):[0,1,2,5,6,9,11,12,13,15,16,17].includes(tag)))throw Error("Invalid cockpit addendum material");
  if(k>=counts[0]&&!(id==="works"?[34,35,36,37,38,39].includes(tag):[0,1,2,9,11,12,15,16,17].includes(tag)))throw Error("Invalid wheel addendum material");
 }
 return {id,vertices,indices,counts};
}
async function loadCockpitVariant(id){
 const d=cockpitVariants[id];if(!d)return null;
 const response=await fetch("assets/"+d.file);if(!response.ok)throw Error("Car-specific cockpit could not load");
 const compressed=await response.arrayBuffer();
 if(compressed.byteLength!==d.bytes)throw Error("Car-specific cockpit download size mismatch");
 if(globalThis.crypto?.subtle){const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",compressed));const computed=Array.from(digest,b=>b.toString(16).padStart(2,"0")).join("");if(computed!==d.sha256)throw Error("Car-specific cockpit integrity check failed")}
 return parseCockpitVariant(await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),id);
}
async function loadCockpitPack(){
 const url="assets/cockpit-e31025d5f51b9448.bin.gz";
 const response=await fetch(url);if(!response.ok)throw Error("Cockpit mesh could not load");
 const compressed=await response.arrayBuffer();
 if(globalThis.crypto?.subtle){
  const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",compressed));
  const actual=Array.from(digest,x=>x.toString(16).padStart(2,"0")).join("");
  if(actual!=="e31025d5f51b944808f66faf223af12a3bfbde1947d9db0c53bc5a05e5a38802")throw Error("Cockpit mesh file failed its integrity check");
 }
 const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"));
 return parseCockpitPack(await new Response(stream).arrayBuffer());
}
async function Vs(r){
 let e=0,t={},world=RallyWorld.enabled(),selected=world?RallyStage.find("ouninpohja"):RallyStage.active();
 const visual=[...new Set(Object.values(RallyStage.maps(selected)))];
 const requested=Ri.concat(visual,RallyStage.sedan.file);if(RallyStage.sedan.paint)requested.push(RallyStage.sedan.paint);
 if(globalThis.BUNDLE){
  await Promise.all(requested.map(async n=>{t[n]=await kl(n);r(++e/requested.length)}));
  checkCockpitMesh(t["cabin.raw"],t["indices.raw"],t["cabin.json"]);
 }else{
  const custom=selected.id!=="fir-pass",rest=requested.filter(n=>!["cabin.raw","indices.raw","cabin.json"].includes(n)&&(!custom||!RallyStage.files.has(n))),total=rest.length+1+(custom?1:0)+(cockpitVariants[RallyStage.sedan.id]?1:0);
  const pack=world?Promise.resolve().then(async()=>{Object.assign(t,{"course.json":RallyWorld.createCourse(),"ranges.json":[],"grove.json":Array(19).fill(0),"earth.raw":new ArrayBuffer(0),"grove.raw":new ArrayBuffer(0)});t["world.assets"]=await RallyWorldAssets.load();t["world-assets.json"]=t["world.assets"];t.worldAssets=t["world.assets"];t.worldTraffic=await RallyWorldTrafficRender.load();r(++e/total)}):custom?RallyStage.fetchPack(selected).then(data=>{Object.assign(t,data);r(++e/total)}):null;
  const id=RallyStage.sedan.id,addendum=cockpitVariants[id]?loadCockpitVariant(id).then(v=>{t["cabin.variant"]=v}).catch(error=>{console.warn("Using original cockpit fallback:",error.message)}).finally(()=>r(++e/total)):null;
  await Promise.all([pack,addendum,loadCockpitPack().then(mesh=>{Object.assign(t,mesh);r(++e/total)}),...rest.map(async n=>{t[n]=await kl(n);r(++e/total)})]);
 }
 if(globalThis.BUNDLE&&selected.id!=="fir-pass")Object.assign(t,await RallyStage.fetchPack(selected));return t;
}
// Exact original FIRCOCK6 static mounting components: 668 shaft triangles,
// 1936 receiver/quick-release triangles, 4146 instrument-pod triangles.
// The V34 per-car seating fit moved wheel/paddles but not the gold receiver.
const cabinMountRanges=Object.freeze({shaftEnd:668*3,receiverEnd:2604*3,podEnd:6750*3});
const cabinPodFit=Object.freeze({i20:[.34,0,.008],gr:[.34,0,.008],a3:[.34,0,.008]});
function inspectCabinMount(vertices,indices){
 const shaft=new Set(),receiver=new Set(),pod=new Set();
 const {shaftEnd,receiverEnd,podEnd}=cabinMountRanges;
 if(indices.length<podEnd)return null;
 const a=Math.cos(.237),b=Math.sin(.237);
 for(let k=0;k<podEnd;k++){
  const id=indices[k],i=id*16,tag=vertices[i+11],x=vertices[i]+.518,y=vertices[i+1]-1,z=vertices[i+2]+.315;
  const along=a*y-b*z,radius=Math.hypot(x,b*y+a*z);
  if(k<receiverEnd){
   if(radius>.063||along<.057||along>.335||(k<shaftEnd?tag!==0:tag!==1))return null;
   (k<shaftEnd?shaft:receiver).add(id);
  }else{
   if(vertices[i]<-.632||vertices[i]>-.474||vertices[i+1]<1.20||vertices[i+1]>1.31||vertices[i+2]<-.329||vertices[i+2]>-.217||
    !(tag===0||tag===1||tag===6||tag>=20&&tag<=33))return null;
   pod.add(id);
  }
 }
 if(shaft.size!==432||receiver.size!==1376||pod.size!==4288)return null;
 const selected=new Set([...shaft,...receiver,...pod]);
 if(selected.size!==6096)return null;
 // No later static or skinned triangles may share the moved vertices.
 for(let i=podEnd;i<indices.length;i++)if(selected.has(indices[i]))return null;
 return {shaft,receiver,pod};
}
function fitSteeringMount(vertices,mount,profile,variant){
 const G=cabinSeatingMatrix(profile),a=Math.cos(.237),b=Math.sin(.237);
 const transform=(id,blend)=>{
  const i=id*16,p=new C(vertices[i],vertices[i+1],vertices[i+2]),n=new C(vertices[i+3],vertices[i+4],vertices[i+5]);
  const fitted=p.clone().applyMatrix4(G),normal=n.clone().transformDirection(G);
  p.lerp(fitted,blend);n.lerp(normal,blend).normalize();
  vertices.set(p.toArray(),i);vertices.set(n.toArray(),i+3);
 };
 // All concentric mating surfaces stay in the same rigid coordinate system.
 // The column's concealed rear returns to its original firewall anchor.
 for(const id of mount.receiver)transform(id,1);
 for(const id of mount.shaft){
  const at=id*16,along=a*(vertices[at+1]-1)-b*(vertices[at+2]+.315);
  const q=Math.max(0,Math.min(1,(along-.180)/.140));transform(id,1-q*q*(3-2*q));
 }
 const delta=cabinPodFit[profile];
 const move=id=>{const k=id*16;for(let j=0;j<3;j++)vertices[k+j]+=delta[j]};
 for(const id of mount.pod)move(id);
 // The actual source i20 binnacle remains fitted around its instrument pod.
 if(profile==="i20"){
  const vv=variant.vertices,ix=variant.indices,ids=new Set();let triangles=0;
  const inside=id=>{const j=id*16;return vv[j+11]===15&&vv[j]>=-.6551&&vv[j]<=-.4479&&vv[j+1]>=1.2289&&vv[j+1]<=1.3101&&vv[j+2]>=-.3441&&vv[j+2]<=-.2189};
  for(let k=0;k<variant.counts[0];k+=3)if(inside(ix[k])&&inside(ix[k+1])&&inside(ix[k+2])){
   triangles++;ids.add(ix[k]);ids.add(ix[k+1]);ids.add(ix[k+2]);
  }
  if(triangles!==31)throw Error("Unexpected i20 instrument binnacle geometry");
  const offset=vertices.length/16-variant.vertices.length/16;for(const id of ids)move(offset+id);
 }
}
function newCabinPodPedestal(profile){
 // Closed, textured metal backing and two short fixed posts; no new texture,
 // material group, network request, or render pass.
 const d=cabinPodFit[profile],x=-.552+d[0],y=1.274+d[1],vertices=[],indices=[];
 const box=(cx,cy,cz,w,d,h,tint,tag)=>{
  const corners=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,c])=>[cx+a*w/2,cy+b*d/2,cz+c*h/2]);
  for(const [face,n] of [[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,1,5,4],[0,-1,0]],[[3,7,6,2],[0,1,0]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]]]){
   const k=vertices.length/16;
   for(const i of face){const p=corners[i];vertices.push(...p,...n,p[0]*2+p[1],p[2]*2+p[1],...tint,tag,0,0,.86,.94)}
   indices.push(k,k+1,k+2,k,k+2,k+3);
  }
 };
 // Base intersects the existing dash substrate; the posts overlap both
 // base and back housing. No part floats above the panel.
 box(x,y,-.348,.108,.054,.012,[.16,.17,.18],12);
 for(const dx of [-.034,.034])box(x+dx,y+.012,-.327,.017,.026,.046,[.19,.20,.21],12);
 box(x,y+.010,-.305,.098,.032,.012,[.23,.25,.26],11);
 return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices)};
}
// V57 continuous molded dashboard with physically recessed instruments,
// reusing the tested steering mount, plate, display tags, gloves and geometry.
function rallyReferenceCabin(mesh,baseVertices,profile,mount){
 const vertices=[],ix=[],V=mesh.vertices||baseVertices;
 const add=(p,n,col,tag)=>{let i=vertices.length/16;vertices.push(...p,...n,p[0]*2+p[1]*.6,p[2]*2+p[1]*.3,...col,tag,0,0,.91,.94);return i};
 const norm=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const quad=(p,col,tag=12)=>{const n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0]))),k=vertices.length/16;p.forEach(q=>add(q,n,col,tag));ix.push(k,k+1,k+2,k,k+2,k+3)};
 const box=(x,y,z,w,d,h,col,tag=12)=>{
  const p=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(a=>[x+a[0]*w/2,y+a[1]*d/2,z+a[2]*h/2]);
  for(const f of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]])quad(f.map(j=>p[j]),col,tag);
 };
 // Chamfered shell with actual perimeter surfaces and recessed profile.
 const shell=(x,y,z,w,d,h,col,tag=12,bevel=.009)=>{
  const r=Math.min(bevel,w*.22,h*.22),b=Math.min(r,d*.22);
  const ring=(Y,sh)=>{const W=w/2-sh,H=h/2-sh,R=Math.min(r,W*.8,H*.8);return [[-W+R,-H],[W-R,-H],[W,-H+R],[W,H-R],[W-R,H],[-W+R,H],[-W,H-R],[-W,-H+R]].map(([u,v])=>[x+u,Y,z+v])};
  const rows=[ring(y-d/2,b),ring(y-d/2+b,0),ring(y+d/2-b,0),ring(y+d/2,b)];
  for(let j=0;j<3;j++)for(let k=0;k<8;k++)quad([rows[j][k],rows[j+1][k],rows[j+1][(k+1)%8],rows[j][(k+1)%8]],col,tag);
  for(let k=1;k<7;k++){const a=rows[0],b=rows[3];for(const p of [[a[0],a[k],a[k+1]],[b[0],b[k+1],b[k]]]){const n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0]))),i=vertices.length/16;p.forEach(q=>add(q,n,col,tag));ix.push(i,i+1,i+2)}}
 };
 const tube=(a,b,r,col,tag=11,N=12)=>{
  const d=norm(sub(b,a)),u=norm(cross(d,Math.abs(d[2])>.9?[1,0,0]:[0,0,1])),v=cross(d,u);
  const normals=Array.from({length:N},(_,k)=>u.map((x,j)=>x*Math.cos(k*2*Math.PI/N)+v[j]*Math.sin(k*2*Math.PI/N)));
  const ring=(p,n)=>p.map((x,j)=>x+r*n[j]);
  const k=vertices.length/16;
  for(const point of [a,b])normals.forEach(n=>add(ring(point,n),n,col,tag));
  for(let j=0;j<N;j++){const n=(j+1)%N;ix.push(k+j,k+n,k+N+n,k+j,k+N+n,k+N+j)}
  for(const [p,dir] of [[a,-1],[b,1]]){
   const n=d.map(x=>x*dir),c=add(p,n,col,tag),f=vertices.length/16;
   normals.forEach(x=>add(ring(p,x),n,col,tag));
   for(let j=0;j<N;j++){const k=f+j,l=f+(j+1)%N;ix.push(c,dir===1?k:l,dir===1?l:k)}
  }
 };
 const carbon=[.21,.22,.238],rubber=[.075,.083,.093],steel=[.62,.63,.65],black=[.03,.033,.035],paint=[.26,.28,.30],white=[.85,.84,.80],red=[.80,.035,.026];
 const rhd=profile==="works", sign=rhd?-1:1, driver=-.518+cabinRigOffsets[profile][0], middle=-.13;
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const bell=(u,r)=>smooth(1-Math.abs(u)/r);
 const panelX=u=>middle+sign*u;
 // One complete static dashboard surface, with curved hood, instrument pocket,
 // recessed passenger shelf and a rolled lower edge. No floating appliqué shroud.
 const lo=-1.00,hi=.725;
 const crossSection=x=>{
  const d=Math.abs(x-driver),h=.142*bell(d,.27),s=bell((x-panelX(.46)),.39),b=.016*Math.pow(Math.abs((x-middle)/.85),2),
   c=bell(d,.235),q=smooth((d-.16)/.16)*s;
  const m=smooth(1-Math.abs(x-panelX(.026))/.155);return [[1.643,-.348],[1.595,-.326],[1.48,-.311+h*.13-b],[1.365,-.307+h*.5-b],
   [1.245,-.306+h-b],[1.159,-.316+h-b],[1.123,-.333+h*.95-b],[1.113,-.355+h*.84-b],
   [1.142+.104*c+.082*q,-.380+h*.74-b],[1.155+.092*c+.108*q,-.406+h*.44-b],
   [1.154+.077*c+.117*q,-.445+h*.18-b],[1.127+.052*c+.080*q,-.475+h*.06-b],
   [1.102+.043*c,-.493-b],[1.098+.032*c,-.539-b],[1.096+.018*c,-.624-b],
   [1.131,-.692-b],[1.17,-.721-b],[1.49,-.738],[1.643,-.674],[1.643,-.348]].map(([y,z],k)=>[x,k>=8&&k<=15?y*(1-.8*m)+1.122*.8*m:y,z+(k>=2&&k<=16?(.104*(1-.90*c)*smooth((k-1)/3)*smooth((17-k)/3)) :0)]);
 };
 const N=80,rows=Array.from({length:N+1},(_,j)=>crossSection(lo+(hi-lo)*j/N)),L=rows[0].length-1,start=vertices.length/16;
 const col=profile==="a3"?[.27,.286,.306]:profile==="gr"?[.235,.25,.27]:profile==="works"?[.25,.263,.275]:[.244,.26,.278];
 for(let j=0;j<=N;j++)for(let k=0;k<L;k++){
  const a=rows[Math.max(0,j-1)][k],b=rows[Math.min(N,j+1)][k],f=rows[j][(k+1)%L],g=rows[j][(k+L-1)%L];
  add(rows[j][k],norm(cross(sub(f,g),sub(b,a))),col,13);
 }
 for(let j=0;j<N;j++)for(let k=0;k<L;k++){
  const a=start+j*L+k,b=start+(j+1)*L+k,c=start+j*L+(k+1)%L,d=start+(j+1)*L+(k+1)%L;
  ix.push(a,c,b,c,d,b);
 }
 // Sealed dash ends close behind real door trims; material finish continuous.
 // Fan uses a point inside the profile rather than a giant overlapping face.
 for(const jj of [0,N]){
  const rr=rows[jj],p=[rr[0][0],1.39,-.51],n=[jj===0?-1:1,0,0],a=add(p,n,col,13);
  for(let k=0;k<L;k++){let i=add(rr[k],n,col,13),j=add(rr[(k+1)%L],n,col,13);ix.push(a,jj===0?j:i,jj===0?i:j)}
 }
 const screw=(x,y,z,r=.0047)=>{tube([x,y+.001,z],[x,y-.003,z],r,steel,11,12);box(x,y-.0035,z,r*1.10,.001,r*.22,black,12)};
 const panel=(x,y,z,w,h,r=.012)=>{
  // 12 mm metal plate sits in molded face; face is flush with dash. Inlaid
  // twill is a distinct surface layer with independently beveled edges.
  shell(x,y+.003,z,w+.008,.015,h+.008,paint,15,r);
  shell(x,y-.006,z,w,.005,h,carbon,17,r*.7);
  const fy=y-.009;
  for(const dx of [-w*.465,w*.465])for(const dz of [-h*.423,h*.423])screw(x+dx,fy,z+dz);
  return fy;
 };
 const toggle=(x,y,z,state=0)=>{
  tube([x,y+.004,z],[x,y-.002,z],.0078,steel,11,14);
  tube([x,y-.003,z],[x,y-.016,z+(state?.007:-.007)],.0034,steel,11,12);
  tube([x,y-.016,z+(state?.007:-.007)],[x,y-.019,z+(state?.008:-.008)],.0043,steel,11,8);
  box(x,y-.002,z+.017,.012,.001,.002,white,5);
 };
 const fuse=(x,y,z,c)=>{
  shell(x,y+.001,z,.025,.012,.019,black,12,.004);
  shell(x,y-.005,z,.020,.009,.014,c,1,.002);
  box(x,y-.010,z,.011,.001,.002,[.5,.53,.56],5);
 };
 const dial=(x,y,z,r,angle)=>{
  tube([x,y+.005,z],[x,y-.010,z],r,steel,11,32);
  tube([x,y-.011,z],[x,y-.012,z],r*.86,black,12,32);
  for(let j=0;j<11;j++){const a=-2.35+j*.47;let sn=Math.sin(a),cs=Math.cos(a);tube([x+r*.65*sn,y-.013,z+r*.65*cs],[x+r*.80*sn,y-.013,z+r*.80*cs],.0008,white,5,6)}
  tube([x,y-.014,z],[x+Math.sin(angle)*r*.68,y-.014,z+Math.cos(angle)*r*.68],.0018,red,5,8);
  tube([x,y-.013,z],[x,y-.017,z],r*.13,steel,11,12);
 };
 // Keep the passenger plate on the *lower* molded fascia; shelf remains visibly
 // recessed above it. Reference has no pair of sticking-out round air vents.
 const px=panelX(.40),pz=-.452,py=panel(px,1.093,pz,.54,.116);
 for(let j=0;j<12;j++){
  let x=px-.235+j*.0426;
  toggle(x,py,pz+.029,j%3===0);
  if(j===0||j===1||j===2){fuse(x,py,pz-.012,j===0?[.04,.57,.28]:j===1?[.035,.30,.74]:red);fuse(x,py,pz-.037,j===0?[.04,.40,.22]:j===1?[.08,.24,.49]:[.50,.055,.045])}
  else{
   shell(x,py-.001,pz-.023,.027,.014,.034,[.045,.052,.060],12,.002);
   box(x,py-.009,pz-.022,.018,.001,.005,[.37,.39,.41],5);
   if(j===4||j===5)tube([x,py,pz+.005],[x,py-.004,pz+.005],.0037,red,5,12);
  }
 }
 // Carbon centre panel, molded flush below dashboard lip. Two round gauges,
 // e-stop, main ignition and a mixed row of switches share one face.
 const mx=panelX(.026),upperY=panel(mx,1.108,-.353,.196,.102,.011),my=panel(mx,1.108,-.493,.196,.159,.014);
 dial(mx-.041,my,-.455,.029,-.84);dial(mx+.041,my,-.455,.029,1.06);
 dial(mx-sign*.047,upperY,-.349,.025,.55);
 tube([mx+sign*.053,upperY+.002,-.348],[mx+sign*.053,upperY-.013,-.348],.016,steel,11,24);
 tube([mx+sign*.053,upperY-.013,-.348],[mx+sign*.053,upperY-.020,-.348],.012,red,1,24);
 for(let j=0;j<4;j++){const x=mx-.052+j*.034;toggle(x,upperY,-.390,j%2)}
 for(let j=0;j<5;j++){const x=mx-.064+j*.032;toggle(x,my,-.530,j%2);if(j===0||j===3)tube([x,my,-.507],[x,my-.004,-.507],.003,red,5,12)}
 // Live rally stopwatch, located in the original auxiliary meter recess.
 const tx=panelX(.52),ty=1.184,tz=-.348;
 shell(tx,ty,tz,.166,.044,.060,black,12,.006);
 shell(tx,ty-.024,tz,.126,.007,.040,[.155,.24,.42],5,.004);
 // Six seven-segment digits and punctuation read MM:SS.hh. Segment tags
 // 60–101 are reserved for this clock; the cabin vertex shader illuminates
 // the correct bars from the same elapsed hundredths used by the race HUD.
 const seg=[[0,.010,.016,.0018],[-.008,.005,.0018,.009],[.008,.005,.0018,.009],[0,0,.016,.0018],[-.008,-.005,.0018,.009],[.008,-.005,.0018,.009],[0,-.010,.016,.0018]];
 for(const [digit,dx] of [-.047,-.030,-.009,.008,.030,.047].entries())for(let k=0;k<7;k++){
  const [a,b,w,h]=seg[k];box(tx+dx+a*.70,ty-.029,tz+b*.91,w*.70,.001,h*.91,[.70,.79,.99],60+digit*7+k);
 }
 for(const dz of [-.004,.004])box(tx-.0195,ty-.029,tz+dz,.0022,.001,.0022,[.70,.79,.99],5);
 box(tx+.019,ty-.029,tz-.009,.0022,.001,.0022,[.70,.79,.99],5);
 for(const side of [-1,1])for(const dz of [-.013,.013])box(tx+side*.072,ty-.026,tz+dz,.010,.004,.010,[.57,.60,.63],12);
 // Real-live digital instrument mesh becomes a flush part of the driver
 // binnacle: all original digit masks, LED tags and display animation retained.
 const fitted=profile==="works"?[.828,0,0]:cabinPodFit[profile],dst=V;
 const old=[-.553+fitted[0],1.255+fitted[1],-.273+fitted[2]];
 const target=[driver,1.177,-.295];
 for(const id of mount.pod){
  const i=id*16;dst[i]+=target[0]-old[0];dst[i+1]+=target[1]-old[1];dst[i+2]+=target[2]-old[2];
 }
 const ibc=[.065,.071,.083];
 shell(driver,target[1]+.041,target[2],.195,.086,.129,ibc,12,.025);
 // Steel instrument bezel side switch bank: subtle bright band rather than
 // a separate screen stand; matches the curved hood and connected fascia.
 const ix0=driver+sign*.125,iy=1.147,iz=-.347;
 for(let j=0;j<3;j++){toggle(ix0+sign*.023,iy,iz-.033*j,j%2);screw(driver-sign*.118,iy,iz-.026*j,.0033)}
 // Aluminum dash demister surrounds follow upper molded surface.
 for(const x of [panelX(.56),panelX(-.44)]){
  shell(x,1.446,-.245,.118,.066,.013,steel,11,.006);
  box(x,1.439,-.238,.092,.044,.006,black,12);
  for(let j=0;j<4;j++)box(x-.032+j*.021,1.439,-.234,.003,.038,.004,paint,12);
 }
 // Camera on the passenger A-pillar. Mount meets the painted pillar with a
 // short bent steel clamp; rubber housing faces windscreen, not the roof.
 const cx=rhd?-.745:.535,cy=1.177,cz=-.132;
 const mountSide=sign;
 tube([cx+mountSide*.135,cy+.128,cz-.155],[cx+mountSide*.038,cy+.020,cz-.036],.012,paint,16,16);
 tube([cx+mountSide*.038,cy+.020,cz-.036],[cx,cy,cz-.022],.009,steel,11,16);
 shell(cx,cy,cz,.084,.055,.055,rubber,12,.008);
 shell(cx,cy-.029,cz,.059,.006,.035,black,12,.004);
 tube([cx+sign*.026,cy-.032,cz+.012],[cx+sign*.026,cy-.034,cz+.012],.003,[.02,.25,.66],5,10);
 // Secondary amber timing box, with its own fixed pillar bracket and cover.
 const ax=cx+sign*.045,ay=cy-.095,az=cz-.116;
 tube([ax+sign*.083,ay+.15,az-.025],[ax,ay+.034,az-.011],.008,paint,16,16);
 shell(ax,ay,az,.089,.048,.069,[.79,.30,.048],15,.007);
 shell(ax,ay-.025,az+.004,.063,.004,.023,black,12,.004);
 for(const dx of [-.033,.033])screw(ax+dx,ay-.028,az-.022,.0028);
 for(let i=0;i<3;i++)box(ax-.021+i*.021,ay-.028,az+.026,.011,.002,.003,[.65,.56,.37],12);
 // Molded header trim follows the sloping roof, making the windshield
 // opening deliberately shallow. Width and end curves physically connect the
 // satin A-pillar triangle; no dark screen-space mask.
 const headerY=[.37,.56,.74,.91,1.053,1.163,1.188];
 const headerZ=[.327,.295,.257,.214,.157,.122,.140];
 const NX=40,hstart=vertices.length/16;
 const hdr=(j,k)=>{const x=-.94+1.66*j/NX,side=Math.pow(Math.abs((x+.11)/.83),3);
   const yy=headerY[k],zz=headerZ[k]+.069*side+.009*Math.cos((x+.13)*19)*Math.sin(k*Math.PI/6);return [x,yy,zz]};
 for(let j=0;j<=NX;j++)for(let k=0;k<headerY.length;k++){
   let a=hdr(Math.max(0,j-1),k),b=hdr(Math.min(NX,j+1),k),u=hdr(j,Math.max(0,k-1)),w=hdr(j,Math.min(headerY.length-1,k+1));
   add(hdr(j,k),norm(cross(sub(b,a),sub(w,u))).map(n=>-n),[.105,.116,.135],16);
 }
 for(let j=0;j<NX;j++)for(let k=0;k<headerY.length-1;k++){const i=hstart+j*headerY.length+k,ii=i+headerY.length;ix.push(i,ii,i+1,ii,ii+1,i+1)}
 // Stamped longitudinal roof ribs and seams, with a rounded light-catching
 // crown rather than an unlit featureless plane. All coordinates are roof-local.
 for(const rib of [-.73,-.49,-.20,.20,.45,.64]){
  const j=Math.round((rib+.94)/1.66*NX);
  for(let k=0;k<5;k++){const a=hdr(j,k),b=hdr(j,k+1);a[2]-=.004;b[2]-=.004;tube(a,b,.007,[.13,.145,.175],16,12)}
 }
 // Narrow glossy rolled edge encases the cross-car roof beam.
 for(let j=0;j<NX;j++)tube(hdr(j,5),hdr(j+1,5),.014,[.18,.20,.23],16,12);
 // Two recessed air outlets in a shallow molded pod, physically intersecting
 // the headliner at its upper surface instead of hanging from a bracket.
 const ox=-.13,oy=.85,oz=.196;
 shell(ox,oy+.036,oz+.018,.216,.13,.085,paint,15,.028);
 for(let side of [-1,1]){
  const x=ox+side*.054;
  tube([x,oy-.023,oz+.004],[x,oy-.032,oz+.004],.034,paint,15,32);
  tube([x,oy-.033,oz+.004],[x,oy-.035,oz+.004],.027,black,12,32);
  for(let j=-1;j<=1;j++)box(x,oy-.037,oz+.004+j*.010,.037,.004,.002,rubber,12);
 }
 tube([ox,oy+.05,oz-.021],[ox,oy+.080,oz-.055],.008,paint,16);
 tube([ox,oy+.080,oz-.052],[ox,oy+.080,oz-.065],.017,steel,11,24);
 // Tucked wiring at the recessed headliner.
 for(const x of [ox-.127,ox+.127]){
  const c=[[x,.72,.28],[x,.85,.248],[x,.94,.205],[x,.98,.190]];
  for(let j=0;j<3;j++)tube(c[j],c[j+1],.0049,rubber,12,12);
 }
 // A-pillars retain their original structure; slender satin tubes and gussets
 // make the tubular cage form readable. Do not cover windscreen or wiper.
 for(const x of [-.965,.697]){
  const side=x<0?-1:1;
  tube([x+side*.018,1.10,-.325],[x-side*.17,.91,.244],.021,paint,16,20);
  tube([x-side*.17,.91,.244],[x-side*.055,.30,.326],.021,paint,16,20);
  tube([x-side*.17,.91,.244],[x-side*.045,1.06,.11],.0125,paint,16,14);
  tube([x-side*.17,.91,.244],[x-side*.23,1.14,.126],.011,paint,16,14);
 }
 // Fixed geometry of the new dashboard replaces old dash, pedestal and flat
 // panels; source pillars, pedals, door trims and original rig indices remain.
 const reserved=new Set([...mount.shaft,...mount.receiver,...mount.pod]),baseCount=baseVertices.length/16;
 const staticKeep=[];
 for(let i=0;i<mesh.groups[0];i+=3){
  let ids=[mesh.indices[i],mesh.indices[i+1],mesh.indices[i+2]];
  if(ids.every(j=>reserved.has(j))){staticKeep.push(...ids);continue}
  let x=0,y=0,z=0,t=dst[ids[0]*16+11];for(const id of ids){x+=dst[id*16]/3;y+=dst[id*16+1]/3;z+=dst[id*16+2]/3}
  // Source door models stay intact. Dash slab, previous fabricated facias and
  // original front controls are fully enclosed/replaced, not layered.
  const dashTrim=y>.86&&y<1.575&&z<-.248&&z>-.775&&x>-.946&&x<.67;
  const overDashScreens=y>1.15&&y<1.36&&z>-.35&&z<-.16&&x>-.73&&x<.36&&ids.some(j=>j>=baseCount);
  if(t===13||dashTrim||overDashScreens)continue;
  staticKeep.push(...ids);
 }
 const staticAdded=ix.length;
 // Reuse the original rotating three-spoke wheel and its real leather rim;
 // a gold-anodized annular front hub with physical centre recess co-rotates
 // in the very same group as the steering spokes, never on the static dash.
 if(!rhd){
  // Broader three-spoke machined center plates fitted inside existing leather
  // hoop, in the original rotating local frame. No hand or rim vertices altered.
  const wheelPoint=(x,r,a)=>[-.518+x,1+a*Math.cos(.237)+r*Math.sin(.237),-.315-a*Math.sin(.237)+r*Math.cos(.237)];
  for(const theta of [Math.PI*.5,-Math.PI*.5,Math.PI]){
   const sn=Math.sin(theta),cs=Math.cos(theta),p=(r,w,e)=>wheelPoint(sn*r+cs*w,cs*r-sn*w,e);
   const outline=[[.018,-.030],[.115,-.022],[.141,-.012],[.141,.012],[.115,.022],[.018,.030]];
   const front=outline.map(([r,w])=>p(r,w,-.021)),back=outline.map(([r,w])=>p(r,w,-.009));
   for(let k=1;k<5;k++){const p=[front[0],front[k],front[k+1]],n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0]))),j=vertices.length/16;p.forEach(v=>add(v,n,[.31,.33,.35],15));ix.push(j,j+1,j+2)}
   for(let k=0;k<6;k++){let j=(k+1)%6;quad([front[k],back[k],back[j],front[j]],[.24,.26,.285],15)}
   for(let k=1;k<5;k++){const p=[back[0],back[k+1],back[k]],n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0]))),j=vertices.length/16;p.forEach(v=>add(v,n,[.21,.23,.25],15));ix.push(j,j+1,j+2)}
  }
  const a=[-.518,1-.031*Math.cos(.237),-.315+.031*Math.sin(.237)];
  const b=[-.518,1-.047*Math.cos(.237),-.315+.047*Math.sin(.237)];
  tube(a,b,.032,[.95,.64,.18],1,36);
  const c=[-.518,1-.048*Math.cos(.237),-.315+.048*Math.sin(.237)];
  const d=[-.518,1-.050*Math.cos(.237),-.315+.050*Math.sin(.237)];
  tube(c,d,.0132,[.13,.125,.11],12,28);
  for(let j=0;j<6;j++){const phi=j*Math.PI/3,x=-.518+.022*Math.sin(phi),y=d[1]+.022*Math.sin(.237)*Math.cos(phi),z=d[2]+.022*Math.cos(.237)*Math.cos(phi);tube([x,y,z],[x,y-.0018,z],.0027,steel,11,10)}
 }
 const full=new Float32Array(dst.length+vertices.length);full.set(dst);full.set(vertices,dst.length);
 const groups=mesh.groups.slice(),out=new Uint32Array(mesh.indices.length-mesh.groups[0]+staticKeep.length+ix.length),offset=dst.length/16;
 out.set(staticKeep);let n=staticKeep.length;
 for(let i=0;i<staticAdded;i++)out[n++]=offset+ix[i];
 groups[0]=n;
 out.set(mesh.indices.subarray(mesh.groups[0],mesh.groups[0]+mesh.groups[1]),n);n+=mesh.groups[1];
 for(let i=staticAdded;i<ix.length;i++)out[n++]=offset+ix[i];
 groups[1]+=ix.length-staticAdded;
 out.set(mesh.indices.subarray(mesh.groups[0]+mesh.groups[1]),n);
 return {vertices:full,indices:out,groups,referenceDetail:{vertices:vertices.length/16,indices:ix.length,staticAdded,removed:mesh.groups[0]-staticKeep.length}};
}

function cabinView(assets){
 // Remove the bonnet, vents and trim from BOTH cockpit seats and the helmet probe.
 // Keep the validated source pack immutable, including all animated group offsets.
 const src=new Uint32Array(assets["indices.raw"]),v=new Float32Array(assets["cabin.raw"]);
 const groups=assets["cabin.json"].slice(),kept=new Uint32Array(src.length);
 let n=0;
 for(let i=0;i<groups[0];i+=3){
  if(v[src[i]*16+11]===14)continue;
  kept[n++]=src[i];kept[n++]=src[i+1];kept[n++]=src[i+2];
 }
 kept.set(src.subarray(groups[0]),n);
 const count=n+src.length-groups[0];groups[0]=n;
 const variant=assets["cabin.variant"];
 if(variant?.id==="works"){
  const baseCount=v.length/16,combined=new Float32Array(v.length+variant.vertices.length);
  combined.set(v);combined.set(variant.vertices,v.length);
  const mount=inspectCabinMount(v,src);
  if(!mount){console.warn("Using original cockpit: unexpected Subaru mounting geometry");activeCockpitVariant=null;return {indices:kept.subarray(0,count),groups}}
  // Rigid right-hand mount preserving measured shaft/hub overlap. Retain the
  // rally display to keep live instrumentation separate from stock gauge art.
  for(const set of [mount.shaft,mount.receiver,mount.pod])for(const id of set)combined[id*16]+=.828;
  const staticIndices=[],rotatingIndices=[],axisY=Math.cos(.237),axisZ=-Math.sin(.237);
  for(let k=0;k<n;k+=3){
   const a=kept[k]*16,b=kept[k+1]*16,c=kept[k+2]*16,tag=v[a+11];
   const z=(v[a+2]+v[b+2]+v[c+2])/3,y=(v[a+1]+v[b+1]+v[c+1])/3;
   // Keep the original structural roof, cage and underbody/backing, remove
   // only the cockpit trim in the volume occupied by the supplied interior.
   if(k<cabinMountRanges.podEnd||tag!==13&&(z>-.23||y<.23||y>1.70||z<-.98))staticIndices.push(kept[k],kept[k+1],kept[k+2]);
  }
  // Retain only the original hidden concentric rear hub, not the old rim.
  const isHub=id=>{const p=id*16,x=v[p]+.518,y=v[p+1]-1,z=v[p+2]+.315;
   const a=axisY*y+axisZ*z,r=Math.hypot(x,-axisZ*y+axisY*z);
   return v[p+11]===12&&a>.018&&a<.09&&r<.061};
  for(let k=n;k<n+groups[1];k+=3)if(isHub(kept[k])&&isHub(kept[k+1])&&isHub(kept[k+2]))rotatingIndices.push(kept[k],kept[k+1],kept[k+2]);
  const newGroups=groups.slice(),idx=[];
  for(let k=0;k<variant.counts[0];k++)staticIndices.push(variant.indices[k]+baseCount);
  for(let k=variant.counts[0];k<variant.indices.length;k++)rotatingIndices.push(variant.indices[k]+baseCount);
  newGroups[0]=staticIndices.length;newGroups[1]=rotatingIndices.length;
  const result=new Uint32Array(newGroups.reduce((x,y)=>x+y,0));result.set(staticIndices);result.set(rotatingIndices,staticIndices.length);
  result.set(kept.subarray(n+groups[1],count),staticIndices.length+rotatingIndices.length);
  activeCockpitVariant="works";return rallyReferenceCabin({vertices:combined,indices:result,groups:newGroups},v,"works",mount);
 }
 if(!variant){activeCockpitVariant=null;return {indices:kept.subarray(0,count),groups};}
 const mount=inspectCabinMount(v,src);
 if(!mount){console.warn("Using original cockpit: unexpected steering-mount geometry");return {indices:kept.subarray(0,count),groups}}
 const profile=variant.id,baseCount=v.length/16,combinedInput=new Float32Array(v.length+variant.vertices.length);combinedInput.set(v);combinedInput.set(variant.vertices,v.length);
 try{fitSteeringMount(combinedInput,mount,profile,variant)}catch(error){console.warn("Using original cockpit:",error.message);return {indices:kept.subarray(0,count),groups}}
 const pedestal=newCabinPodPedestal(profile),newV=new Float32Array(combinedInput.length+pedestal.vertices.length);
 newV.set(combinedInput);newV.set(pedestal.vertices,combinedInput.length);
 const touched=new Uint8Array(baseCount);
 // Reshape/re-materialise the high-resolution original dash as a substrate.
 // Only the fixed dash surface is changed, not window/helmet/glove vertices.
 for(let k=0;k<n;k++){
  const i=kept[k],at=i*16;if(touched[i])continue;touched[i]=1;
  if(newV[at+11]!==13)continue;
  const x=newV[at],y=newV[at+1],z=newV[at+2],weight=Math.max(0,Math.min(1,(1.58-y)/.30));
  if(profile==="i20"){
   newV[at+2]=z-.012*weight+.007*Math.cos((x+.15)*4)*weight;
   newV[at+8]*=.92;newV[at+9]*=1.025;newV[at+10]*=1.13;
  }else if(profile==="gr"){
   newV[at+2]=z-.016*weight+.012*Math.sin((x+.2)*3)*weight;
   newV[at+8]*=.88;newV[at+9]*=.93;newV[at+10]*=.97;
  }else if(profile==="a3"){
   // The genuine supplied A3 dashboard is fitted above this substrate.
   // Keep the high-res original material backing and close the discreet seams.
   newV[at+2]=z-.025*weight;newV[at+8]*=.82;newV[at+9]*=.85;newV[at+10]*=.88;
  }
 }
 // Recolor only the original center index marking on the wheel. Preserve
 // its softly beveled mesh and the real leather contact surface under it.
 for(let k=n;k<n+groups[1];k++){
  const i=kept[k],at=i*16;if(touched[i])continue;touched[i]=1;
  if(newV[at+2]<-.18||newV[at+8]<.40||newV[at+8]<newV[at+10]*1.4)continue;
  const color=profile==="i20"?[.04,.46,.74]:profile==="gr"?[.75,.06,.04]:[.73,.74,.75];
  newV.set(color,at+8);
 }
 // Insert own static and wheel groups; all other groups keep exact old indices.
 // This never moves indices across glove/arm group boundaries.
 const combined=new Uint32Array(count+variant.indices.length+pedestal.indices.length),newGroups=groups.slice();
 let dst=0,srcAt=0,extAt=0;
 for(let g=0;g<groups.length;g++){
  combined.set(kept.subarray(srcAt,srcAt+groups[g]),dst);srcAt+=groups[g];dst+=groups[g];
  if(g<2){const amount=variant.counts[g];for(let z=0;z<amount;z++)combined[dst++]=variant.indices[extAt++]+baseCount;newGroups[g]+=amount}
  if(g===0){const offset=combinedInput.length/16;for(const i of pedestal.indices)combined[dst++]=i+offset;newGroups[g]+=pedestal.indices.length}
 }
 activeCockpitVariant=profile;
 return rallyReferenceCabin({vertices:newV,indices:combined,groups:newGroups},v,profile,mount);
}
/* CAMERA_EXPOSURE_V40 */
function photoExposureStep(previous,frame,night,cut=false){
 const ambient=Number.isFinite(frame.ambient)?frame.ambient:(night?.48:.90);
 // Conservative exposure compensation using the authored local route light
 // field. Do not lift true night blacks or wash out snow.
 const reference=night?.48:.90;
 const goal=Math.max(night?-.08:-.22,Math.min(night?.08:.30,.78*Math.log2(reference/Math.max(.16,ambient))));
 const time=Number.isFinite(frame.t)?frame.t:0;
 if(!previous||cut||time<previous.time||time-previous.time>.40)return {ev:goal,time};
 const dt=Math.min(.12,Math.max(0,time-previous.time));
 const rate=goal>previous.ev?1.55:3.20;
 return {ev:previous.ev+(goal-previous.ev)*(1-Math.exp(-dt*rate)),time};
}
function photoFocusDepth(frame){
 if(!frame.cinematic||!frame.vehicle?.model||!frame.world)return 0;
 const m=frame.vehicle.model,v=frame.world;
 const depth=v[3]*m[12]+v[7]*m[13]+v[11]*(m[14]+.65)+v[15];
 return Number.isFinite(depth)?Math.max(1.01,Math.min(180,depth)):0;
}
/* END_CAMERA_EXPOSURE_V40 */
// V43: half-float linear radiance in all scene colours and world probes.
// Masks, asset textures and depth keep their original format. Texture
// alpha is never transformed (probe distance, opacity and coverage).
// With no EXT_color_buffer_float, use the established RGBA8 path instead.
const rallyHdrTargets=new Set(["outsideTex","mirrorTex","probe","oldProbe","probeScratch","cabinProbe","frameTex","wiperTex"]);
const rallyHdrLayers=new Set(["Forest floor","Foliage","Asphalt","Clouds","Cockpit","Static cabin reflection","Windscreen","Forest edge","Works paint","Tyre trail","Tyre impressions"]);
function rallyHdrShader(name,src,enabled){
 if(!enabled||(!rallyHdrLayers.has(name)&&name!=="Lens"&&name!=="Chase lens"))return src;
 src=src.replace("#version 300 es","#version 300 es\n#define RALLY_HDR 1");
 if(name==="Lens"||name==="Chase lens"){
  // The final image samples and filters actual scene-linear light, including
  // over-white values. Resolve exposure and SDR shoulder only once.
  const a=src.indexOf("vec3 photoGrade("),b=src.indexOf("\nfloat hash(",a);
  if(a<0||b<a)throw Error("HDR output shader changed");
  src=src.slice(0,a)+`vec3 photoGrade(vec3 rgb,float gain){
   vec3 c=max(rgb,vec3(0.))*pow(gain,2.2);
   float peak=max(c.r,max(c.g,c.b));
   if(peak>.68){
     float shoulder=.68+.32*(1.-exp(-(peak-.68)/.32));
     c*=shoulder/max(peak,.0001);
   }
   return pow(c,vec3(1./2.2));
  }\n`+src.slice(b);
  // Only over-bright radiance contributes to the optical halo.
  src=src.replaceAll("glow-.715","glow-.92").replaceAll("wide-.738","wide-1.12")
    .replaceAll("halo-.72","halo-.92").replaceAll("wide-.74","wide-1.12");
  return src;
 }
 // The existing material artists' functions use display-shaped working
 // colours. Decode only samples of linear intermediate textures at their
 // read site, then encode their output. Texture assets remain untouched.
 // Two generic 'tex' sampler parameters are used only for the two world
 // probe lookup functions in Works paint and Cockpit.
 const generic=name==="Works paint"||name==="Cockpit"?"|tex":"";
 const targets="outsideTex|mirrorTex|probe|oldProbe|probeScratch|cabinProbe|frameTex|wiperTex"+generic;
 const samples=new RegExp("\\btexture(Lod)?\\(\\s*("+targets+")\\b","g");
 src=src.replace(samples,(_,lod,sampler)=>(lod?"rallyReadLod(":"rallyRead(")+sampler);
 const helper=`
 vec4 rallyDecode(vec4 v){return vec4(pow(max(v.rgb,vec3(0.)),vec3(1./2.2)),v.a);}
 vec4 rallyRead(sampler2D s,vec2 uv){return rallyDecode(texture(s,uv));}
 vec4 rallyRead(sampler2D s,vec2 uv,float bias){return rallyDecode(texture(s,uv,bias));}
 vec4 rallyReadLod(sampler2D s,vec2 uv,float lod){return rallyDecode(textureLod(s,uv,lod));}
 `;
 src=src.replace("precision highp float;","precision highp float;\n"+helper);
 if(!src.includes("void main()"))throw Error("HDR layer has no entrance: "+name);
 return src.replace("void main()","void rallyLayer()")+
  "\nvoid main(){rallyLayer();pixel.rgb=pow(max(pixel.rgb,vec3(0.)),vec3(2.2));}\n";
}
// V47: output stays at device-pixel resolution; render scale is a separate
// budget, allowed to supersample, and changes only after sustained pressure.
// The cap bounds memory at very large/high-DPI window sizes.
function rallyPixelBudget(width,height,dpr,software,touch,maxSize,scale){
 const capW=Math.min(maxSize,software?1000:touch?1920:2880);
 const capH=Math.min(maxSize,software?680:touch?1200:1800);
 const pixel=Math.min(Math.max(1,dpr||1),capW/width,capH/height);
 const outputW=Math.max(1,Math.floor(width*pixel)),outputH=Math.max(1,Math.floor(height*pixel));
 const effective=Math.min(scale,capW/outputW,capH/outputH);
 return {outputW,outputH,sceneW:Math.max(1,Math.round(outputW*effective)),sceneH:Math.max(1,Math.round(outputH*effective))};
}
function rallyResolutionStep(state,ms,touch,software,preferSharp=false){
 const max=software?1:touch?1.04:1.16,min=software?.76:touch?.80:.84;
 if(!state)state={scale:1,fast:0,slow:0,avg:16.67,msaa:preferSharp&&!touch&&!software,cooldown:0};
 if(!(ms>0&&ms<=250))return {...state,fast:0,slow:0};
 const avg=state.avg+(ms-state.avg)*.075;
 let {scale,fast,slow,msaa,cooldown}=state;
 cooldown=Math.max(0,cooldown-1);
 // 60 fps is the target, not the display refresh rate. Ignore isolated
 // stalls; require a sustained run of frames, then allow recovery.
 if(avg>19.8){slow++;fast=0;}else if(avg<16.95){fast++;slow=0;}else{fast=0;slow=0;}
 // First remove optional multisample cost, not resolution. Try it again
 // only after a long stable recovery, avoiding repeated visual oscillations.
 if(slow>=48&&msaa&&!preferSharp){msaa=false;cooldown=900;slow=fast=0;}
 if(slow>=72){scale=Math.max(min,Math.round((scale-.08)*100)/100);slow=fast=0;}
 if(fast>=210){
  if(!touch&&!software&&!msaa&&cooldown===0)msaa=true;
  else if(scale<max)scale=Math.min(max,Math.round((scale+.04)*100)/100);
  slow=fast=0;
 }
 return {scale,fast,slow,avg,msaa,cooldown};
}
// Directional edge resolve, evaluated in approximately perceptual luma even
// when the input is linear HDR. Flat and low-contrast material detail is
// returned untouched instead of the V46 global diagonal blur.
const rallyEdgeAA=`
float rallyEdgeLuma(vec3 v){
#ifdef RALLY_HDR
 v=sqrt(max(v,vec3(0.)));
#endif
 return dot(v,vec3(.256,.657,.087));
}
vec3 rallyEdgeResolve(vec2 p,vec2 texel,vec3 centre){
 vec3 nw=texture(frameTex,p+texel*vec2(-.70,-.70)).rgb;
 vec3 ne=texture(frameTex,p+texel*vec2( .70,-.70)).rgb;
 vec3 sw=texture(frameTex,p+texel*vec2(-.70, .70)).rgb;
 vec3 se=texture(frameTex,p+texel*vec2( .70, .70)).rgb;
 float a=rallyEdgeLuma(nw),b=rallyEdgeLuma(ne),d=rallyEdgeLuma(sw),e=rallyEdgeLuma(se),m=rallyEdgeLuma(centre);
 float hi=max(m,max(max(a,b),max(d,e))),lo=min(m,min(min(a,b),min(d,e)));
 float range=hi-lo;
 if(range<max(.035,hi*.105))return centre;
 vec2 dir=vec2(d+e-a-b,a+d-b-e);
 float reduce=max(.018,(a+b+d+e)*.026);
 dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+reduce),vec2(-4.),vec2(4.))*texel;
 vec3 inner=.5*(texture(frameTex,p-dir/6.).rgb+texture(frameTex,p+dir/6.).rgb);
 vec3 outer=.5*inner+.25*(texture(frameTex,p-dir*.5).rgb+texture(frameTex,p+dir*.5).rgb);
 float v=rallyEdgeLuma(outer);
 vec3 edge=(v<lo||v>hi)?inner:outer;
 // A point or a nearly horizontal subpixel highlight has little directional
 // gradient. Recover fractional coverage instead of leaving a dashed line.
 float neighbours=(a+b+d+e)*.25;
 float sub=clamp(abs(m-neighbours)/max(range,.001),0.,1.);
 float isolated=1.-smoothstep(.12,.62,length(dir/texel));
 edge=mix(edge,(nw+ne+sw+se)*.25,.33*sub*sub*isolated);
 return mix(centre,edge,smoothstep(max(.026,hi*.084),max(.075,hi*.21),range));
}
`;
// V48: use the exterior coverage channel and perceptual colour edges as
// additional signals. Blue-on-dark panel gaps and red lamp trims can have
// similar luma, so luma-only FXAA misses them even at native resolution.
const rallyCarAA=`
vec4 rallyCarSignal(vec4 v){
 vec3 rgb=max(v.rgb,vec3(0.));
#ifdef RALLY_HDR
 rgb=sqrt(rgb);
#endif
 return vec4(rgb,1.-v.a);
}
float rallySignal(vec4 v,int channel){
 return channel==3?v.a:channel==0?v.r:channel==1?v.g:channel==2?v.b:dot(v.rgb,vec3(.256,.657,.087));
}
vec3 rallyChaseResolve(vec2 p,vec2 texel,vec4 centre){
 vec4 nw=texture(frameTex,p+texel*vec2(-.70,-.70));
 vec4 ne=texture(frameTex,p+texel*vec2( .70,-.70));
 vec4 sw=texture(frameTex,p+texel*vec2(-.70, .70));
 vec4 se=texture(frameTex,p+texel*vec2( .70, .70));
 vec4 m=rallyCarSignal(centre),a=rallyCarSignal(nw),b=rallyCarSignal(ne),d=rallyCarSignal(sw),e=rallyCarSignal(se);
 vec4 high=max(m,max(max(a,b),max(d,e))),low=min(m,min(min(a,b),min(d,e)));
 bool car=high.a>.22;
 vec4 north=m,south=m,west=m,east=m;
 vec3 crossColour=centre.rgb;
 if(car){
  vec4 n=texture(frameTex,p+vec2(0.,-.83)*texel),s=texture(frameTex,p+vec2(0.,.83)*texel);
  vec4 w=texture(frameTex,p+vec2(-.83,0.)*texel),e0=texture(frameTex,p+vec2(.83,0.)*texel);
  north=rallyCarSignal(n);south=rallyCarSignal(s);west=rallyCarSignal(w);east=rallyCarSignal(e0);
  high=max(high,max(max(north,south),max(west,east)));low=min(low,min(min(north,south),min(west,east)));
  crossColour=(n.rgb+s.rgb+w.rgb+e0.rgb)*.25;
 }
 // Preserve the original low-contrast road/foliage threshold outside the
 // car. On the car use the strongest perceptual chroma or coverage edge.
 int channel=4;
 if(car){
  vec4 range=high-low;
  channel=range.r>range.g?0:1;
  if(range.b>range[channel])channel=2;
  if(range.a>.20&&range.a>range[channel]*.85)channel=3;
 }
 float av=rallySignal(a,channel),bv=rallySignal(b,channel),dv=rallySignal(d,channel),ev=rallySignal(e,channel),mv=rallySignal(m,channel);
 float nv=rallySignal(north,channel),sv=rallySignal(south,channel),wv=rallySignal(west,channel),ev2=rallySignal(east,channel);
 float hi=max(max(mv,max(max(av,bv),max(dv,ev))),max(max(nv,sv),max(wv,ev2)));
 float lo=min(min(mv,min(min(av,bv),min(dv,ev))),min(min(nv,sv),min(wv,ev2)));
 float range=hi-lo;
 float threshold=car?max(.017,hi*.065):max(.035,hi*.105);
 if(range<threshold)return centre.rgb;
 vec2 dir=vec2(dv+ev-av-bv,av+dv-bv-ev);
 if(car)dir+=vec2(sv-nv,wv-ev2);
 float reduce=max(car?.012:.018,(av+bv+dv+ev)*.026);
 dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+reduce),vec2(-4.),vec2(4.))*texel;
 vec4 i=.5*(texture(frameTex,p-dir/6.)+texture(frameTex,p+dir/6.));
 vec4 o=.5*i+.25*(texture(frameTex,p-dir*.5)+texture(frameTex,p+dir*.5));
 float v=rallySignal(rallyCarSignal(o),channel);
 vec3 edge=(v<lo||v>hi)?i.rgb:o.rgb;
 float neighbours=(av+bv+dv+ev)*.25;
 float sub=clamp(abs(mv-neighbours)/max(range,.001),0.,1.);
 float isolated=1.-smoothstep(.12,.62,length(dir/texel));
 vec3 ring=(nw.rgb+ne.rgb+sw.rgb+se.rgb)*.25;
 if(car)ring=mix(ring,crossColour,.5);
 edge=mix(edge,ring,(car?.43:.33)*sub*sub*isolated);
 float strength=car?smoothstep(threshold,max(.055,hi*.17),range):smoothstep(max(.026,hi*.084),max(.075,hi*.21),range);
 return mix(centre.rgb,edge,strength);
}
`;
// Both colour and depth can be resolved between equal-format, equal-size
// buffers, but some browser/GPU combinations reject multisample depth blits.
// Test once per target allocation before any real chase rendering.
function rallyChaseDepthResolve(gl,msaa,target,w,h){
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,msaa);
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,target);
 gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.DEPTH_BUFFER_BIT,gl.NEAREST);
 const available=gl.getError()===0;
 gl.bindFramebuffer(gl.FRAMEBUFFER,target);
 return available;
}
function rallyCentroid(name,vertex,fragment){
 if(!["Foliage","Forest edge"].includes(name))return [vertex,fragment];
 // Interpolate inside covered pixels when chase MSAA is active; never
 // extrapolate tiny triangles into implausibly bright HDR fireflies.
 const v=vertex.replace(/^out (vec[234]|float) ([A-Za-z0-9_,]+);/gm,"centroid out $1 $2;");
 const f=fragment.replace(/^in (vec[234]|float) ([A-Za-z0-9_,]+);/gm,"centroid in $1 $2;");
 return [v,f];
}
function rallyLensAA(name,source){
 if(name!=="Lens"&&name!=="Chase lens")return source;
 const marker='void main(){';
 const pos=source.lastIndexOf(marker);
 if(pos<0)throw Error('Missing lens entrance');
 source=source.slice(0,pos)+(name==="Chase lens"?rallyCarAA:rallyEdgeAA)+source.slice(pos);
 if(name==="Lens"){
  const start=source.indexOf(' vec2 spread=texel*.586;',pos),end=source.indexOf(' vec3 halo=',start);
  if(start<0||end<0)throw Error('Unexpected cockpit lens');
  return source.slice(0,start)+' vec3 raw=texture(frameTex,uv).rgb;\n vec3 c=rallyEdgeResolve(uv,texel,raw);\n'+source.slice(end);
 }
 const start=source.indexOf(' vec3 nw=texture(frameTex,uv-.71*texel).rgb;',pos),end=source.indexOf(' float z=metres(uv);',start);
 if(start<0||end<0)throw Error('Unexpected chase lens');
 return source.slice(0,start)+' c=rallyChaseResolve(uv,texel,frame);\n'+source.slice(end);
}
// Preserve an available native-size geometric AA mode when an incremental
// supersample would exceed its sample-pixel budget. Slow frames still fall
// back to smaller internal scenes through the existing frame-time controller.
function rallyPreserveMsaaBudget(gl,format,budget,software,touch){
 const base=rallyMsaaSamples(gl,format,budget.outputW,budget.outputH,software,touch);
 if(!base)return budget;
 const desired=rallyMsaaSamples(gl,format,budget.sceneW,budget.sceneH,software,touch);
 if(desired>=base)return budget;
 const factor=Math.min(1,Math.sqrt(8400000/(base*budget.sceneW*budget.sceneH)));
 return {...budget,sceneW:Math.max(1,Math.floor(budget.sceneW*factor)),sceneH:Math.max(1,Math.floor(budget.sceneH*factor))};
}
// WebGL2 multisample storage support is format-dependent, notably for HDR.
// Never downgrade colour format just to get AA. Limit the extra transient
// renderbuffer storage to a fixed sample-pixel budget, and leave mobile on
// the fast directional resolve. MSAA is optional, not a start-up dependency.
function rallyMsaaSamples(gl,format,width,height,software,touch){
 if(software||touch||width*height>3200000)return 0;
 try{
  const color=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)||[]);
  const depth=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES)||[]);
  return [4,2].find(n=>color.includes(n)&&depth.includes(n)&&width*height*n<=8400000)||0;
 }catch(_){return 0;}
}
/* Rally World renderer. Coherent deterministic geometry streamed in geographic
   cells, independent of frame history. The map, vehicle and road mesh share a
   heightfield and road graph. GPU buffers have a strict residency budget. */
(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;root.WorldRender=api;})(globalThis,()=>{
"use strict";
const TILE=256,STEP=8,COARSE=32,FAR=64,TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const hash=(x,z,s=0)=>{let i=Math.imul(x|0,1597334677)^Math.imul(z|0,3812015801)^Math.imul(s|0,974711);i=Math.imul(i^(i>>>16),2246822519);return ((i^(i>>>13))>>>0)/4294967296;};
const palette={snow:[.83,.87,.91],alpine:[.46,.47,.42],forest:[.28,.36,.20],meadow:[.43,.50,.25],desert:[.65,.45,.27],canyon:[.60,.30,.16],farmland:[.48,.52,.26]};
const roadColours={tarmac:[.26,.28,.30],wet:[.22,.24,.25],gravel:[.55,.46,.34],dirt:[.59,.38,.22],sand:[.69,.49,.30],snow:[.69,.74,.78],ice:[.45,.58,.65]};
const roadTag={tarmac:50,wet:51,gravel:52,dirt:53,sand:54,snow:55,ice:56};
const caches=new WeakMap, assetsByWorld=new WeakMap;
function tileKey(x,z){return x+":"+z;}
function landHeight(world,x,z){const raw=world.rawHeight(x,z),rh=world.roadHeight(x,z),reach=80+Math.min(1250,Math.abs(raw-rh)*3.8),r=world.nearestRoad(x,z,reach+6);if(!r)return raw;const h=world.terrainHeight(x,z,r,raw),d=r.distance-r.width*.5,t=clamp((d-3)/6,0,1);return lerp(Math.min(h,r.y-.32),h,t*t*(3-2*t));}
function lattice(world,x,z,step=STEP){const ax=Math.floor(x/step)*step,az=Math.floor(z/step)*step,tx=(x-ax)/step,tz=(z-az)/step,h=(a,b)=>landHeight(world,a,b);const a=h(ax,az),b=h(ax+step,az),c=h(ax+step,az+step),d=h(ax,az+step);return tx>=tz?a+(b-a)*tx+(c-b)*tz:a+(c-d)*tx+(d-a)*tz;}
function driveHeight(world,x,z){const s=world.sample(x,z);return s.onRoad?(s.road?.y??world.terrainHeight(x,z))+.035:lattice(world,x,z);}
function normal(a,b,c){const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,len=Math.hypot(x,y,z)||1;return [x/len,y/len,z/len];}
function quad(out,pts,cols,uv,tag,morph=null,norms=null){const n=normal(pts[0],pts[1],pts[2]);for(let k=0;k<4;k++){const v=pts[k];out.push(...v,...(norms?norms[k]:n),...uv[k],...(Array.isArray(cols[0])?cols[k]:cols),tag,morph?morph[k]:0);}}
function flattenAsset(out,asset,o){const f=(typeof RallyWorldAssets!=='undefined'?RallyWorldAssets:globalThis.RallyWorldAssets)?.transform;if(!f||!asset)return;const src=f(asset,o.x,o.z,o.y,o.heading,o.scale,o.tint);for(let j=0;j<src.length;j+=12)out.push(...src.subarray(j,j+12),0);}
/* Far models keep their footprint and height. A road user sees an 8m
   house at 1.6km as fewer than 5 pixels in a 960px frame. The same roof
   silhouette remains, without keeping millions of invisible roof tiles. */
function proxyAsset(out,asset,o){
 const b=asset?.bounds;if(!b)return;const lo=b[0],hi=b[1],c=Math.cos(o.heading),s=Math.sin(o.heading),p=(x,y,z)=>[o.x+(x*c-y*s)*o.scale,o.z+(x*s+y*c)*o.scale,o.y+z*o.scale],col=o.kind==='house'?(o.biome==='desert'||o.biome==='canyon'?[.65,.44,.29]:[.54,.45,.34]):[.53,.33,.20],uv=[[0,0],[1,0],[1,1],[0,1]],h=o.kind==='house'?lerp(lo[2],hi[2],.73):hi[2]*.78;
 const a=p(lo[0],lo[1],lo[2]),b0=p(hi[0],lo[1],lo[2]),c0=p(hi[0],hi[1],lo[2]),d=p(lo[0],hi[1],lo[2]),e=p(lo[0],lo[1],h),f=p(hi[0],lo[1],h),g=p(hi[0],hi[1],h),j=p(lo[0],hi[1],h);
 for(const q of [[a,b0,f,e],[b0,c0,g,f],[c0,d,j,g],[d,a,e,j]])quad(out,q,col,uv,17);
 if(o.kind==='house'){const r1=p(lo[0],(lo[1]+hi[1])*.5,hi[2]),r2=p(hi[0],(lo[1]+hi[1])*.5,hi[2]);quad(out,[e,f,r2,r1],[.37,.25,.20],uv,17);quad(out,[j,r1,r2,g],[.37,.25,.20],uv,17);quad(out,[e,r1,j,j],col,uv,17);quad(out,[f,g,r2,r2],col,uv,17);}
 else {const r=p((lo[0]+hi[0])*.5,(lo[1]+hi[1])*.5,hi[2]);for(const q of [[e,f,r,r],[f,g,r,r],[g,j,r,r],[j,e,r,r]])quad(out,q,col,uv,17);}
}
function colour(world,x,z,y){const mix=world.biomeMix(x,z);let c=[0,0,0],sum=0;for(const [b,w] of Object.entries(mix)){const p=palette[b]||palette.meadow;for(let j=0;j<3;j++)c[j]+=p[j]*w;sum+=w;}if(!sum)c=palette[world.biomeAt(x,z)]||palette.meadow;else c=c.map(v=>v/sum);const mul=.91+.16*hash(Math.floor(x/48),Math.floor(z/48),7)+.04*Math.sin(x*.013+z*.019);return c.map(v=>v*mul);}
function houses(world){let c=caches.get(world);if(c)return c;const houseTiles=new Map,houses=[];for(const s of world.settlements||[]){const radius=clamp(s.radius||220,100,550),count=Math.min(25,Math.max(8,Math.floor(radius/22)));for(let j=0;j<count;j++){const a=hash(s.x,s.z,j+10)*TAU,r=35+hash(s.z,s.x,j+40)*(radius-35),x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;const near=world.nearestRoad(x,z,150);if(near&&near.distance<19)continue;if(world.lakeAt?.(x,z)?.water)continue;const biome=world.biomeAt(x,z),o={x,z,y:world.terrainHeight(x,z),kind:"house",biome,variant:Math.floor(hash(x,z,91)*6),heading:a,scale:.85+hash(x,z,93)*.30,tint:.9+hash(x,z,94)*.16,r:5};if(houses.some(h=>Math.hypot(h.x-x,h.z-z)<16))continue;houses.push(o);const key=tileKey(Math.floor(x/TILE),Math.floor(z/TILE));if(!houseTiles.has(key))houseTiles.set(key,[]);houseTiles.get(key).push(o);}}c={houses,houseTiles};caches.set(world,c);return c;}
function assetName(o,assets){const names=Object.keys(assets||{});if(o.kind==='house'){const desert=o.biome==='desert'||o.biome==='canyon';const selected=names.filter(n=>desert?/^desert_(adobe|stepped|oasis|roadside|canyon|terracotta)/.test(n):!n.startsWith('desert_'));return selected[o.variant%Math.max(1,selected.length)];}return o.asset;}
function features(world,ix,iz, assets){let out=[];for(const o of houses(world).houseTiles.get(tileKey(ix,iz))||[]){const n=assetName(o,assets),a=assets[n];out.push({...o,asset:n,bounds:a?.bounds||[[-5,-5,0],[5,5,6]]});}
 for(let k=0;k<(world.biomeAt((ix+.5)*TILE,(iz+.5)*TILE)==='forest'?108:36);k++){const x=(ix+hash(ix,iz,k*3+101))*TILE,z=(iz+hash(ix,iz,k*3+102))*TILE,b=world.biomeAt(x,z);const U=hash(ix,iz,k*3+103);if(world.lakeAt?.(x,z)?.water)continue;const road=world.nearestRoad(x,z,24);if(road&&road.distance<(road.edge?.width||8)*.55+4)continue;if(out.some(o=>o.kind==='house'&&Math.hypot(o.x-x,o.z-z)<10))continue;const density={snow:.15,alpine:.28,forest:.94,meadow:.44,desert:.34,canyon:.32}[b]||.32;if(U>density)continue;const scale=.74+hash(ix,iz,k+600)*.62,heading=hash(ix,iz,k+700)*TAU,y=world.terrainHeight(x,z);
 if(b==='desert'||b==='canyon'){const types=b==='canyon'?['desert_sandstone_boulder','desert_sandstone_tower','desert_dry_scrub']:['desert_saguaro_tall','desert_saguaro_small','desert_agave','desert_dry_scrub','desert_sandstone_boulder'];const a=types[Math.floor(hash(ix,iz,k+800)*types.length)];out.push({x,z,y,kind:a.includes('stone')?'rock':'plant',asset:a,scale,heading,tint:.85+hash(ix,iz,k+900)*.3,r:a.includes('tower')?2:a.includes('boulder')?1:.3});}
 else {const group=b==='snow'?Math.floor(hash(ix,iz,k+800)*3):Math.floor(hash(ix,iz,k+800)*10);out.push({x,z,y,kind:'tree',group,scale,heading,tint:.85+hash(ix,iz,k+900)*.28,r:.34*scale});}}
 return out;}
function colliders(world,x,z,radius=8){const out=[],assets=assetsByWorld.get(world)||{};for(let ix=Math.floor((x-radius)/TILE);ix<=Math.floor((x+radius)/TILE);ix++)for(let iz=Math.floor((z-radius)/TILE);iz<=Math.floor((z+radius)/TILE);iz++)for(const o of features(world,ix,iz,assets))if(Math.hypot(o.x-x,o.z-z)<radius+o.r&&(o.kind!=='plant'))out.push(o);return out;}
function makeTerrain(world,ix,iz,step){const out=[],x0=ix*TILE,z0=iz*TILE,N=TILE/step+1,grid=[],coarse=new Map;function h(a,b){const k=tileKey(a,b);if(!coarse.has(k))coarse.set(k,landHeight(world,a,b));return coarse.get(k);}function coarseHeight(x,z){const a=Math.floor(x/COARSE)*COARSE,b=Math.floor(z/COARSE)*COARSE,u=(x-a)/COARSE,v=(z-b)/COARSE,A=h(a,b),B=h(a+COARSE,b),C=h(a+COARSE,b+COARSE),D=h(a,b+COARSE);return u>=v?A+(B-A)*u+(C-B)*v:A+(C-D)*u+(D-A)*v;}for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=x0+i*step,z=z0+j*step,y=landHeight(world,x,z),m=step===STEP?coarseHeight(x,z)-y:0;grid.push({x,z,y,m,c:colour(world,x,z,y)});}
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const v=[grid[j*N+i],grid[j*N+i+1],grid[(j+1)*N+i+1],grid[(j+1)*N+i]];const norms=v.map(p=>{const i=Math.round((p.x-x0)/step),j=Math.round((p.z-z0)/step),l=grid[j*N+Math.max(0,i-1)],r=grid[j*N+Math.min(N-1,i+1)],d=grid[Math.max(0,j-1)*N+i],u=grid[Math.min(N-1,j+1)*N+i],nx=(l.y-r.y)/Math.max(step,r.x-l.x),ny=(d.y-u.y)/Math.max(step,u.z-d.z),n=Math.hypot(nx,ny,1);return[nx/n,ny/n,1/n]});quad(out,v.map(p=>[p.x,p.z,p.y-.065]),v.map(p=>p.c),v.map(p=>[p.x*.1,p.z*.1]),2,v.map(p=>p.m),norms);}
 // The local lake polygon is tessellated in the same grid. Bank cells are
 // refined deterministically; only the water surface uses the fixed level.
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const x=x0+(i+.5)*step,z=z0+(j+.5)*step,L=world.lakeAt?.(x,z);if(!L?.water)continue;const p=[[x-step/2,z-step/2],[x+step/2,z-step/2],[x+step/2,z+step/2],[x-step/2,z+step/2]];if(p.some(q=>!world.lakeAt?.(...q)?.water))continue;quad(out,p.map(q=>[...q,L.lake.level+.015]),[.16,.29,.36],p.map(q=>[q[0]*.1,q[1]*.1]),59);}
 return out;}
function makeRoad(world,ix,iz){const out=[],x0=ix*TILE,z0=iz*TILE;for(const seg of world.querySegments(x0-30,z0-30,x0+TILE+30,z0+TILE+30)){const {edge,a,b}=seg;if(Math.floor((a.x+b.x)/(2*TILE))!==ix||Math.floor((a.z+b.z)/(2*TILE))!==iz)continue;const A=edge.points,idx=A.indexOf(a),prev=A[Math.max(0,idx-1)]||a,next=A[Math.min(A.length-1,idx+2)]||b;const side=(p,q)=>{const dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l];},sa=side(prev,b),sb=side(a,next),width=(edge.width||7)*.5,tag=roadTag[edge.surface]||50,col=roadColours[edge.surface]||roadColours.tarmac;const pos=(p,n,d)=>[p.x+n[0]*d,p.z+n[1]*d,p.y+.055];for(const [l,r,t,c] of [[-width-1.25,-width,57,[.42,.36,.26]],[-width,0,tag,col],[0,width,tag,col],[width,width+1.25,57,[.42,.36,.26]]]){const pts=[pos(a,sa,l),pos(b,sb,l),pos(b,sb,r),pos(a,sa,r)];quad(out,pts,[c[0],c[1],edge.major?1:0],[[l/width,a.distance],[l/width,b.distance],[r/width,b.distance],[r/width,a.distance]],t,pts.map(p=>lattice(world,p[0],p[1],COARSE)+.26-p[2]));}}
 return out;}
function makeMesh(gl,data){if(!data.length)return null;let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=13)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],data[i+j]-(j===2?Math.abs(data[i+12]):0));hi[j]=Math.max(hi[j],data[i+j]+(j===2?Math.abs(data[i+12]):0));}const vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer(),verts=new Float32Array(data),n=verts.length/52,indices=new Uint32Array(n*6);for(let i=0;i<n;i++)indices.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);let off=0;for(const [i,len] of [3,3,2,3,1,1].entries()){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,len,gl.FLOAT,false,52,off);off+=len*4;}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);return{vao,vbo,ibo,count:indices.length,bytes:verts.byteLength+indices.byteLength,quads:n,bounds:[0,0,...lo,...hi]};}
function create(gl,world,loaded,params={}){const assets=loaded['world.assets']||loaded['world-assets.json']||loaded.worldAssets||{};assetsByWorld.set(world,assets);const small=params.small,tiles=new Map,plantBuffer=gl.createBuffer(),stats={tiles:0,quads:0,bytes:0,draws:0},farRadius=4100,nearRadius=small?650:850;let frame=null,cx=0,cz=0,tick=0;
 function drop(m){if(!m)return;gl.deleteBuffer(m.vbo);gl.deleteBuffer(m.ibo);gl.deleteVertexArray(m.vao);}
 function load(ix,iz,detail){const key=tileKey(ix,iz),dist=Math.hypot((ix+.5)*TILE-cx,(iz+.5)*TILE-cz);let tile=tiles.get(key),full=dist<(tile?.full?1750:1450),fine=dist<(tile?.fine?820:630);if(!tile){tile={ix,iz,stamp:tick,step:detail,terrain:makeMesh(gl,makeTerrain(world,ix,iz,detail)),road:makeMesh(gl,makeRoad(world,ix,iz)),features:features(world,ix,iz,assets)};tiles.set(key,tile);}else if(tile.step!==detail){drop(tile.terrain);tile.terrain=makeMesh(gl,makeTerrain(world,ix,iz,detail));tile.step=detail;}if(tile.full!==full||tile.fine!==fine){drop(tile.objects);const o=[];for(const el of tile.features)if(el.asset){if((el.kind==='house'?full:fine))flattenAsset(o,assets[el.asset],el);else if(el.kind==='house'||el.asset==='desert_sandstone_tower')proxyAsset(o,assets[el.asset],el);}tile.objects=makeMesh(gl,o);tile.full=full;tile.fine=fine;}tile.stamp=tick;return tile;}
 let pending=[];
 function prepare(f){frame=f;cx=f.probeWorldOrigin?.[0]??f.eye[0];cz=f.probeWorldOrigin?.[1]??f.eye[1];const ix=Math.floor(cx/TILE),iz=Math.floor(cz/TILE),residentRadius=farRadius+370,span=Math.ceil(residentRadius/TILE),changed=!tick||ix!==prepare.ix||iz!==prepare.iz;
 if(changed){prepare.ix=ix;prepare.iz=iz;tick++;
 const req=[];for(let a=ix-span;a<=ix+span;a++)for(let b=iz-span;b<=iz+span;b++){const x=(a+.5)*TILE,z=(b+.5)*TILE,d=Math.hypot(x-cx,z-cz);if(d>residentRadius||x<world.bounds.minX-TILE||x>world.bounds.maxX+TILE||z<world.bounds.minZ-TILE||z>world.bounds.maxZ+TILE)continue;const key=tileKey(a,b),existing=tiles.get(key),detail=d<nearRadius?STEP:COARSE;if(existing){existing.stamp=tick;if(existing.step===detail&&existing.full===(d<(existing.full?1750:1450))&&existing.fine===(d<(existing.fine?820:630)))continue;}req.push([d,a,b,detail]);}req.sort((a,b)=>a[0]-b[0]);pending=req;
 // On initial entry establish the entire visible terrain before the first
 // frame. Afterwards, prefetch the outer ring incrementally, while keeping
 // already resident tiles outside the visible footprint through each turn.
 for(const [key,t] of tiles)if(t.stamp<tick&&Math.hypot((t.ix+.5)*TILE-cx,(t.iz+.5)*TILE-cz)>residentRadius+TILE){drop(t.terrain);drop(t.road);drop(t.objects);tiles.delete(key);}}
 const start=Date.now();let uploads=0;while(pending.length&&(tick===1||pending[0][0]<570||uploads<2&&Date.now()-start<5)){const [d,a,b,detail]=pending.shift();load(a,b,detail);uploads++;}
 if(changed||uploads){stats.tiles=tiles.size;stats.pending=pending.length;stats.quads=stats.bytes=0;for(const t of tiles.values())for(const m of [t.terrain,t.road,t.objects])if(m){stats.quads+=m.quads;stats.bytes+=m.bytes;}}}
 function bind(program,matrix,pass){gl.useProgram(program.p);if(program.u.vp)gl.uniformMatrix4fv(program.u.vp,false,matrix);if(program.u.passKind)gl.uniform1i(program.u.passKind,pass);if(program.u.worldOrigin)gl.uniform4f(program.u.worldOrigin,cx,cz,0,0);}
 function visible(t,matrix,pass){const x=(t.ix+.5)*TILE,z=(t.iz+.5)*TILE,d=Math.hypot(x-cx,z-cz);if(pass===3)return d<440;if(pass===1||pass===2)return d<1100;return d<farRadius+TILE;}
 function draw(program,matrix,pass){bind(program,matrix,pass);stats.draws=0;const stage=typeof RallyStage!=='undefined'?RallyStage:null,planes=stage?.landscapePlanes(matrix,new Float64Array(24),5);for(const t of tiles.values()){if(!visible(t,matrix,pass))continue;for(const m of [t.terrain,t.road,t.objects])if(m&&(!planes||stage.insideLandscape(m.bounds,planes))){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);stats.draws++;}}}
 function drawPlants(mesh,card,matrix,pass,f,cfg){const groups=Array.from({length:10},()=>[]),cards=[],stage=typeof RallyStage!=='undefined'?RallyStage:null,planes=stage?.landscapePlanes(matrix,new Float64Array(24),8);for(const t of tiles.values()){if(!visible(t,matrix,pass))continue;for(const p of t.features){if(p.kind!=='tree'||planes&&!stage.insidePlant(planes,p.x,p.z,p.y,10,1,28))continue;const d=Math.hypot(p.x-cx,p.z-cz),a=p.heading,s=p.scale,data=[p.x,p.z,p.y,0,s*Math.cos(a),s*Math.sin(a),s,1,p.tint,p.tint,p.tint,1];if(d<180&&pass!==1||pass===3){groups[p.group].push(...data);}else if(card&&d<1200){const c=cfg.cardMeta[p.group];if(c)cards.push(...data,c[0],c[1],c[2],p.group+.25);}}}
 const attributes=(n,stride)=>{for(let k=0;k<n;k++){gl.enableVertexAttribArray(5+k);gl.vertexAttribPointer(5+k,4,gl.FLOAT,false,stride,k*16);gl.vertexAttribDivisor(5+k,1);}};
 if(card&&cards.length){bind(card,matrix,pass);gl.bindVertexArray(cfg.cardVAO);gl.bindBuffer(gl.ARRAY_BUFFER,plantBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(cards),gl.DYNAMIC_DRAW);attributes(4,64);gl.drawArraysInstanced(gl.TRIANGLES,0,pass===0?(small?36:48):24,cards.length/16);}
 bind(mesh,matrix,pass);gl.bindVertexArray(cfg.plantVAO);gl.bindBuffer(gl.ARRAY_BUFFER,plantBuffer);for(let i=0;i<groups.length;i++){if(!groups[i].length)continue;const meta=cfg.plantMeta[i];if(!meta)continue;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(groups[i]),gl.DYNAMIC_DRAW);attributes(3,48);gl.drawArraysInstanced(gl.TRIANGLES,meta[0],meta[1],groups[i].length/12);}}
 return{prepare,draw,drawPlants,stats,colliders:(x,z,r)=>colliders(world,x,z,r)};}
function vertexShader(src){if(!src.includes('layout(location=4) in float surface;')||src.includes('layout(location=5)')||!src.includes('P=point;N=norm;'))return src;return src.replace('layout(location=4) in float surface;','layout(location=4) in float surface;\nlayout(location=5) in float coarseDelta;uniform vec4 worldOrigin;').replace('P=point;N=norm;','P=point;N=norm;P.z+=coarseDelta*smoothstep(385.,540.,length(P.xy-worldOrigin.xy));');}
function shade(program,src){if(program!=='Forest floor')return src;const start=src.indexOf('if(tag==2){'),end=src.indexOf('}else if(tag==22||tag==27){',start);if(start<0||end<0)throw Error('World terrain shader material layout changed');return src.slice(0,start)+`if(tag==2){
 vec3 scan=texture(groundMap,P.xy*.23).rgb;vec3 detail=texture(grit,P.xy*.71).rgb;
 float broad=texture(grit,P.xy*.014).g,terrainPatch=texture(grit,P.xy*.055).r;
 float soilPatch=smoothstep(.54,.81,.56*terrainPatch+.44*broad)*smoothstep(.22,.55,C.g-C.r+.30);
 vec3 bare=vec3(.37,.29,.17)*(.78+.40*scan.g);
 c=mix(C,bare,soilPatch*.58)*(.56+.65*scan.g+.24*detail.r)*(.74+.48*broad);
 c*=.96+.13*texture(grit,P.xy*2.2).g;
 }else if(tag>=50&&tag<=58){
 vec3 scan=texture(groundMap,P.xy*.37).rgb;vec3 fine=texture(grit,P.xy*2.1).rgb;
 float shoulder=smoothstep(.8,1.08,abs(uv.x));
 vec3 base=tag==50?vec3(.24,.26,.28):tag==51?vec3(.19,.21,.23):tag==52?vec3(.54,.46,.35):tag==53?vec3(.56,.37,.24):tag==54?vec3(.67,.49,.30):tag==55?vec3(.76,.81,.85):tag==56?vec3(.48,.62,.71):vec3(.43,.35,.26);
 c=base*(.67+.52*scan.g+.21*fine.g);
 float lane=(1.-smoothstep(.012,.040,abs(uv.x)))*step(.55,fract(uv.y/13.))*step(.6,C.b)*float(tag==50||tag==51);
 float side=(1.-smoothstep(.01,.04,abs(abs(uv.x)-.88)))*step(.6,C.b)*float(tag==50||tag==51);
 c=mix(c,vec3(.82,.82,.75),max(lane,side)*.85);
 }else if(tag==59){
 vec2 p=P.xy*.14;vec3 wave=texture(grit,p+vec2(info.x*.014,0.)).rgb;float fres=pow(1.-max(0.,abs(dot(normalize(N),normalize(ray)))),3.);
 c=mix(vec3(.07,.18,.21),vec3(.52,.65,.71),fres)*(.93+.15*wave.g);
 `+src.slice(end);}
return {create,shade,vertexShader,driveHeight,colliders,layout:houses,makeTerrain,makeRoad,features,lattice};
});

/* WORLD_RENDER_INSTALLED */
function Hs(r,e){const worldMode=!!e["course.json"]?.world;if(!worldMode)RallyStage.prepareBackdrop(e);let t=r.getContext("webgl2",{antialias:!1,alpha:!1,powerPreference:"high-performance",depth:!1,stencil:!1});if(!t)throw Error("This game needs WebGL2. Enable hardware acceleration or try a different browser.");let n=t.getExtension("EXT_texture_filter_anisotropic"),i=t.getExtension("WEBGL_debug_renderer_info"),s=!!i&&/swiftshader|llvmpipe|software rasterizer|microsoft basic render/i.test(t.getParameter(i.UNMASKED_RENDERER_WEBGL)),a=t.getParameter(t.MAX_TEXTURE_SIZE),o=matchMedia("(pointer:coarse)").matches||a<=4096,l=s||o,hdr=!!t.getExtension("EXT_color_buffer_float"),terrain=e["course.json"]?.stage,extra=RallyStage.maps(terrain),c=[...Object.keys(An),"outsideTex","displayTex","mirrorTex","probe","frameTex","drops","wiperTex","cabinProbe","oldProbe","probeScratch",...Object.keys(extra),"sunDepth","carDepth","sceneDepth","livery"],h=(x,L,E)=>{E=RallyStage.shade(x,E,e["course.json"]?.stage);if(worldMode){E=RallyWorldExtreme.shade(x,RallyWorldWeather.shade(x,globalThis.WorldRender.shade(x,E)),false,l);L=globalThis.WorldRender.vertexShader(L);L=RallyWorldWeather.shade(x,L,true);}E=rallyLensAA(x,rallyHdrShader(x,E,hdr));[L,E]=rallyCentroid(x,L,E);let R=t.createProgram();for(let[A,N]of[[t.VERTEX_SHADER,L],[t.FRAGMENT_SHADER,E]]){let z=t.createShader(A);if(t.shaderSource(z,N),t.compileShader(z),!t.getShaderParameter(z,t.COMPILE_STATUS))throw Error(x+" shader "+t.getShaderInfoLog(z));t.attachShader(R,z),t.deleteShader(z)}if(t.linkProgram(R),!t.getProgramParameter(R,t.LINK_STATUS))throw Error(x+" program "+t.getProgramInfoLog(R));let P={};t.useProgram(R);for(let A=0;A<t.getProgramParameter(R,t.ACTIVE_UNIFORMS);A++){let{name:N}=t.getActiveUniform(R,A);P[N]=t.getUniformLocation(R,N),c.includes(N)&&t.uniform1i(P[N],c.indexOf(N))}return{p:R,u:P}},u=h("Forest floor",Ci,Pi),f=h("Foliage",Is,Pi),d=h("Asphalt",Ci,Fs),p=h("Clouds",Ls,Us),g=h("Water",Ds,Ns),m=h("Cockpit",Ps,Os),cabinCapture=h("Static cabin reflection",Ps,cabinCaptureFS),_=h("Windscreen",Ii.replace("pt*2.-1.,0.,1.","pt*2.-1.,1.,1."),Bs),y=h("Lens",Ii,zs),tracking=h("Chase lens",Ii,RallyStage.chaseLens),b=h("Forest edge",Rs,Cs),S=[u,b,f,d,p,g,m,_,y,tracking],M=(x,L)=>t.uniformMatrix4fv(x,!1,L);let probePrograms=[u,b,f,d,p];function I(x,which=S){for(let{p:L,u:E}of which){t.useProgram(L);if(worldMode)RallyWorldWeather.uniforms(t,E,x.weather);for(let R of["eye","info","drive","plane"])E[R]&&t.uniform4fv(E[R],x[R]);if(E.vSun)M(E.vSun,solar.matrix);
if(E.vCarSun)exterior.cast(E,x);
if(E.flare){
 const station=x.s<518?303:x.s<1140?732:1548;
 const [fx,fy,fz,fh,fb]=ie(e["course.json"],station);
 t.uniform4f(E.flare,fx+Math.cos(fh)*6.73,fy-Math.sin(fh)*6.73,fz+fb*6.73+3.37,
  Math.abs(station-x.s)<96?.94+.075*Math.sin(22*x.t):0);
}
if(E.beamOrigin&&x.chassis){const a=x.chassis;t.uniform4f(E.beamOrigin,a[12]+a[4]*1.63,a[13]+a[5]*1.63,a[14]-.565+a[6]*1.63,1)}
E.sourceGauges&&t.uniform4f(E.sourceGauges,x.rpm||0,Math.abs(x.vel||0)*3.6,x.stageClock||0,0),E.stageAim&&x.chassis&&t.uniform4f(E.stageAim,x.chassis[4],x.chassis[5],x.chassis[6],1),E.localEye&&t.uniform4fv(E.localEye,x.local),E.inv&&M(E.inv,x.inv),E.mirror&&M(E.mirror,x.mirror),E.lighting&&t.uniform4f(E.lighting,.846+.883*(x.ambient-.904),x.led,x.rate,x.extension)}}let w=t.ARRAY_BUFFER,D=t.ELEMENT_ARRAY_BUFFER,U=t.TEXTURE_2D;function J(x,L=w,E=!1){let R=t.createBuffer();return t.bindBuffer(L,R),t.bufferData(L,x,E?t.DYNAMIC_DRAW:t.STATIC_DRAW),R}function X(x,L,E=0,R=0,P=0){let A=P;for(let[N,z]of x.entries())t.enableVertexAttribArray(N+E),t.vertexAttribPointer(N+E,z,t.FLOAT,!1,L,A),t.vertexAttribDivisor(N+E,R),A+=4*z}let earthVBO;function q(x,L,E=null){let R=t.createVertexArray();return t.bindVertexArray(R),x===e["earth.raw"]?(earthVBO=J(x)):J(x),X(L,L.reduce((P,A)=>P+A)*4),E&&J(E,D),R}let $=[3,3,2,3,1],k=new Uint32Array(e["earth.raw"].byteLength/48*1.5);for(let x=0,L=0;x<k.length;x+=6,L+=4)k[x]=k[x+3]=L,k[x+1]=L+1,k[x+2]=k[x+4]=L+2,k[x+5]=L+3;let ce=q(e["earth.raw"],$,k),cockpit=cabinView(e),he=q(cockpit.vertices||e["cabin.raw"],[...$,4],cockpit.indices),compactPlants=RallyStage.compactTreeMeshes(e["plants.raw"],e["plants.json"]),be=compactPlants.meta,Ie=e["grove.json"],Ve=q(compactPlants.data,$),we=new Float32Array(16384*12),He=J(we.byteLength,w,!0);X([4,4,4],48,5,1);let qt=t.createVertexArray();t.bindVertexArray(qt);let Pe=new Float32Array((16384+Ie.reduce((a,b)=>a+b,0))*16),Yt=J(Pe.byteLength,w,!0);X([4,4,4,4],64,5,1);let Ke=e["forest.json"].slice(),Zt=t.createVertexArray();t.bindVertexArray(Zt);let Kt=J(Ht*32,w,!0);X([4,4],32,0,1);let At=worldMode?new Tn(true):e["course.json"]?.stage?.rain===false?RallyStage.dryRain:new Tn;t.bindVertexArray(null);let Dn=new Float32Array(e["grove.raw"]),Je=[],Rt=0;for(let x of Ie)Je.push(Dn.subarray(Rt,Rt+x*12)),Rt+=x*12;
const cover=e["course.json"]?.world?new Float32Array(0):RallyStage.groundCover(e,Je);
const cardCapacity=Je.reduce((n,w)=>n+w.length/12,0)+cover.length/12;
if(Pe.length<cardCapacity*16){Pe=new Float32Array(cardCapacity*16);t.bindBuffer(w,Yt);t.bufferData(w,Pe.byteLength,t.DYNAMIC_DRAW);}

Je.push(cover);be.push([0,0,0,1.72,1.67]);Ke.push([1,1,0]);
const landscape=RallyStage.landscapePages(e["earth.raw"],e["ranges.json"]),worldPlanes=new Float64Array(24),rootPages=Je.map(RallyStage.plantPages),fixedTrees=worldMode?Je.map(()=>new Uint8Array(0)):RallyStage.treeModels(Je,e["course.json"],l);
// Stage roots do not change scale/position during a run. Reuse precisely
// the same conservative double-precision bounds in every reflected view.
const plantBounds=Je.map((W,A)=>{
 const shape=be[A],card=Ke[A],rScale=1.16*Math.max(shape[4],card[0]);
 const hi=Math.max(shape[3],card[1]),lo=Math.min(-.65,card[2]-.5*card[1]);
 const sizes=new Float64Array(W.length/4);
 for(let k=0,j=0;k<W.length;k+=12){
  sizes[j++]=rScale*Math.hypot(W[k+4],W[k+5]);sizes[j++]=W[k+6]*hi;sizes[j++]=W[k+6]*lo;
 }
 const pages=rootPages[A].map(([begin,end,bx,by,Bx,By,bz,Bz,bxy,bsz])=>
  [begin,end,bx-rScale*bxy,by-rScale*bxy,bz+bsz*lo,Bx+rScale*bxy,By+rScale*bxy,Bz+bsz*hi]);
 return {sizes,pages};
});
let Ct=e["ranges.json"],Le=cockpit.groups,$e=x=>t.activeTexture(t.TEXTURE0+c.indexOf(x));function at(x,L=!1,E=!1){$e(x);let R=t.createTexture();t.bindTexture(U,R);for(let P of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(U,P,E?t.REPEAT:t.CLAMP_TO_EDGE);return t.texParameteri(U,t.TEXTURE_MIN_FILTER,L?t.LINEAR_MIPMAP_LINEAR:t.LINEAR),t.texParameteri(U,t.TEXTURE_MAG_FILTER,t.LINEAR),R}const textures={...An,...extra};if(RallyStage.sedan.paint)textures.livery=RallyStage.sedan.paint;
for(let[x,L]of Object.entries(textures)){let E=e[L];at(x,!0,!0),t.texImage2D(U,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,E),n&&["trees","asphalt","bark","soil","flock","roadScan","groundMap","shingleMap","rockMap","fibre","grit","livery"].includes(x)&&!s&&t.texParameterf(U,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x==="livery"?8:4,t.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),t.generateMipmap(U)}
for(const file of new Set(Object.values(textures)))e[file].close();
const worldRender=worldMode?globalThis.WorldRender.create(t,e["course.json"].world,e,{small:l}):null;
const worldPlantConfig={plantVAO:Ve,cardVAO:qt,plantMeta:be,cardMeta:Ke};
const trafficRender=worldMode?RallyWorldTrafficRender.create(t,e["course.json"].world,e.worldTraffic,{small:l,hdr}):null;
const solar=RallyStage.makeSun(t,terrain,l,$e,h,Ci,Is,Ct,ce,Ve,Je,be,src=>{
 t.bindBuffer(w,He);t.bufferSubData(w,0,src);
 for(let j=0;j<3;j++)t.vertexAttribPointer(5+j,4,t.FLOAT,!1,48,16*j);
},landscape,worldRender,worldPlantConfig);
const exterior=RallyStage.makeVehicle(t,e[RallyStage.sedan.file],terrain,l,$e,h);
function Ge(x,L=!0,E=!1){let R=at(x,E),P=t.createFramebuffer(),sampleDepth=x==="frameTex",A=sampleDepth?null:L?t.createRenderbuffer():null,N=0,z=0;
let depthMap=null,msaa=null,msaaColor=null,msaaDepth=null,msaaCount=0,msaaW=0,msaaH=0,msaaDrawing=false,msaaDepthOK=false,msaaNeedDepth=false;
function prepMsaa(){
 if(!sampleDepth||msaaW===N&&msaaH===z)return;
 msaaW=N;msaaH=z;
 const format=hdr?t.RGBA16F:t.RGBA8;
 const number=rallyMsaaSamples(t,format,N,z,s,o);
 if(!number){msaaCount=0;msaaDepthOK=false;return;}
 if(!msaa){msaa=t.createFramebuffer();msaaColor=t.createRenderbuffer();msaaDepth=t.createRenderbuffer();}
 t.bindFramebuffer(t.FRAMEBUFFER,msaa);
 t.bindRenderbuffer(t.RENDERBUFFER,msaaColor);
 t.renderbufferStorageMultisample(t.RENDERBUFFER,number,format,N,z);
 t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,msaaColor);
 t.bindRenderbuffer(t.RENDERBUFFER,msaaDepth);
 t.renderbufferStorageMultisample(t.RENDERBUFFER,number,t.DEPTH_COMPONENT24,N,z);
 t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,msaaDepth);
 msaaCount=t.checkFramebufferStatus(t.FRAMEBUFFER)===t.FRAMEBUFFER_COMPLETE?number:0;
 msaaW=N;msaaH=z;t.bindFramebuffer(t.FRAMEBUFFER,P);msaaDepthOK=msaaCount>0&&rallyChaseDepthResolve(t,msaa,P,N,z);
}
function resolve(){
 if(!msaaDrawing)return;msaaDrawing=false;
 t.bindFramebuffer(t.READ_FRAMEBUFFER,msaa);t.bindFramebuffer(t.DRAW_FRAMEBUFFER,P);
 t.blitFramebuffer(0,0,N,z,0,0,N,z,t.COLOR_BUFFER_BIT,t.NEAREST);
 if(msaaNeedDepth)t.blitFramebuffer(0,0,N,z,0,0,N,z,t.DEPTH_BUFFER_BIT,t.NEAREST);
 t.bindFramebuffer(t.FRAMEBUFFER,P);
}
if(sampleDepth){
 $e("sceneDepth");depthMap=t.createTexture();t.bindTexture(U,depthMap);
 for(const name of [t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(U,name,t.CLAMP_TO_EDGE);
 for(const name of [t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(U,name,t.NEAREST);
}
function attachDepth(){
 $e("sceneDepth");t.bindTexture(U,depthMap);t.texImage2D(U,0,t.DEPTH_COMPONENT24,N,z,0,t.DEPTH_COMPONENT,t.UNSIGNED_INT,null);
 t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,U,depthMap,0);
}function Z(W,j){if(!(W===N&&j===z)&&(N=W,z=j,$e(x),t.texImage2D(U,0,hdr&&rallyHdrTargets.has(x)?t.RGBA16F:t.RGBA8,N,z,0,t.RGBA,hdr&&rallyHdrTargets.has(x)?t.HALF_FLOAT:t.UNSIGNED_BYTE,null),E&&t.generateMipmap(U),t.bindFramebuffer(t.FRAMEBUFFER,P),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,U,R,0),sampleDepth&&attachDepth(),A&&(t.bindRenderbuffer(t.RENDERBUFFER,A),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT24,N,z),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,A)),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE))throw Error("Could not allocate "+x)}function de(W=0,j=!0,multi=!1,needsDepth=!1){if(multi)prepMsaa();msaaNeedDepth=needsDepth;msaaDrawing=multi&&msaaCount>0&&(!needsDepth||msaaDepthOK);t.bindFramebuffer(t.FRAMEBUFFER,msaaDrawing?msaa:P),t.viewport(0,0,N,z),j&&(t.clearColor(W,W,0,0),t.clear(t.COLOR_BUFFER_BIT|(A||sampleDepth?t.DEPTH_BUFFER_BIT:0)))}function ht(){resolve();$e(x),t.generateMipmap(U)}return{resize:Z,use:de,filter:ht,get samples(){return msaaCount},get chaseSamples(){return msaaDepthOK?msaaCount:0}}}let It=Ge("outsideTex"),Qe=Ge("mirrorTex",!0,!0),Un=Ge("probe",!0,!0),UnB=Ge("oldProbe",!0,!0),UnC=Ge("probeScratch",!0,!0),cabinAtlas=Ge("cabinProbe",!0,!0),Nn=Ge("frameTex",!0,!0),Fn=Ge("drops",!1,!0),Ni=Ge("wiperTex");at("displayTex",!0);let Jt=document.createElement("canvas");Jt.width=384,Jt.height=192;let Q=Jt.getContext("2d",{alpha:!1}),Fi="";function Js(x){if(activeCockpitVariant){const car=activeCockpitVariant,gear=x.gear<0?"R":String(x.gear),speed=Math.round(Math.abs(x.vel)*3.6),rpm=Math.max(0,Math.round((x.rpm||0)/125)*125),vkey=car+"/"+gear+"/"+Math.round(speed/2)+"/"+rpm;if(vkey===Fi)return;Fi=vkey;
 const accent=car==="i20"?"#4ec0ee":car==="gr"?"#df4144":"#f4e6d7",ink="#dbe5ed";
 Q.fillStyle="#172128";Q.fillRect(0,0,384,192);Q.fillStyle="#252f38";Q.fillRect(0,0,384,28);Q.textAlign="left";Q.font="bold 21px monospace";Q.fillStyle=accent;Q.fillText(car==="i20"?"WRC  /  I20":car==="gr"?"RALLY1  /  GR":"PEGASUS  /  A3",12,23);
 Q.font="bold 128px monospace";Q.fillStyle=ink;Q.fillText(gear,16,153);Q.font="bold 68px monospace";Q.fillText(String(speed).padStart(2,"0"),150,101);Q.font="bold 24px monospace";Q.fillStyle="#93a5b0";Q.fillText("KM/H",285,101);Q.font="bold 32px monospace";Q.fillStyle=ink;Q.fillText(String(rpm),151,147);Q.font="bold 19px monospace";Q.fillText("RPM",294,147);
 for(let k=0;k<14;k++){Q.fillStyle=rpm/9000*14>k?(k>10?"#ee4d48":k>7?"#ffc44e":accent):"#35434c";Q.fillRect(10+k*26,168,22,13)}
 $e("displayTex");t.texImage2D(U,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,Jt);t.generateMipmap(U);return}
 let L=x.s>350?"89":"88",E=x.s>400?"104":"103",R=x.gear+"-"+L+E;if(R===Fi)return;Fi=R,Q.fillStyle="#20272f",Q.fillRect(0,0,384,192),Q.textAlign="left",Q.font="bold 196px monospace",Q.fillStyle="#bed1d9",Q.strokeStyle=Q.fillStyle,Q.lineWidth=6,Q.lineJoin="round";let P=x.gear<0?"R":x.gear;Q.fillText(P,10,166),Q.strokeText(P,10,166);for(let[A,N,z]of[[L,"H\u2082O",4],[E,"OIL",99]])Q.fillStyle="#47535f",Q.fillRect(167,z,216,29),Q.textAlign="left",Q.font="bold 25px monospace",Q.fillStyle="#94a8b8",Q.fillText(N,176,z+24),Q.textAlign="right",Q.font="bold 58px monospace",Q.fillStyle="#bdd0dc",Q.fillText(A,370,z+83);$e("displayTex"),t.texImage2D(U,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,Jt),t.generateMipmap(U)}let ot,lt,renderW,renderH,preferSharp=new URLSearchParams(location.search).get("graphics")==="sharp",resolution=rallyResolutionStep(null,0,o,s,preferSharp),On=resolution.scale,Bn=0,We=s?96:o?128:192,wing=Math.min(We,160);for(let a of [Un,UnB,UnC])a.resize(We*6,We);cabinAtlas.resize(wing*6,wing);const dryDrops=At===RallyStage.dryRain;
if(dryDrops){Fn.resize(1,1);Fn.use(.5);Fn.filter();}function $t(){
 let b=rallyPixelBudget(innerWidth,innerHeight,devicePixelRatio,s,o,a,On);
 if(resolution.msaa)b=rallyPreserveMsaaBudget(t,hdr?t.RGBA16F:t.RGBA8,b,s,o);
 if(r.width!==b.outputW)r.width=b.outputW;if(r.height!==b.outputH)r.height=b.outputH;
 ot=b.outputW;lt=b.outputH;renderW=b.sceneW;renderH=b.sceneH;
 const L=Math.max(1,Math.floor(renderW*(s?.724:1))),E=Math.max(1,Math.floor(renderH*(s?.724:1)));
 It.resize(L,E);Nn.resize(renderW,renderH);Ni.resize(renderW,renderH);
 if(!dryDrops){
  const full=s?1830:o?2448:3360,rainW=Math.min(full,Math.max(1280,Math.ceil(ot*2.15/16)*16));
  Fn.resize(rainW,Math.round(rainW*.336));
 }
 // Keep the existing reflection resolution relative to the full output.
 Qe.resize(Math.max(148,Math.floor(L*.38)),Math.max(112,Math.floor(E*.38)));
 t.bindFramebuffer(t.FRAMEBUFFER,null);
}$t(),addEventListener("resize",$t);let xe=new Float32Array(36),ct=new Int32Array(Je.length*3),Oi=new Int32Array(3e3),$s=new O;const readyHistory=[];function Qs(x,L,E,preload,readyPlants,drawPlane){
 const views=preload||[RallyStage.landscapePlanes(L,new Float64Array(24),E===0?5:2)],visible=drawPlane||views[0];
 let R=0,P=0,treeCards=0,crownCards=0;
 for(let A=0;A<Je.length;A++){
  if(E===1&&A===19)continue;
  const [N,z,Z,de,ht]=be[A],W=Je[A],card=Ke[A],stable=E===0;
  // All large crowns and bushes use permanent geometry and no horizon
  // cutoff. Fine ground cover fades across ≥60m (over one second at 200km/h)
  // and is prepared another 62m farther; its final distant texels are tiny.
  const smallPlant=A>=15,limited=A>=10||E!==0;
  const far=E===0?(A===19?(l?96:152):smallPlant?(l?122:188):(l?185:265)):
    E===1?(A<10?(l?185:275):smallPlant?(l?45:65):(l?77:108)):
      (A<10?(l?230:340):smallPlant?(l?76:110):(l?105:155));
  const fadeStart=Math.max(0,far-(E===0?61:A<10?65:41));
  let Hn=R,zi=0;
  const {sizes,pages}=plantBounds[A];
  for(const page of pages){
   const begin=page[0],end=page[1];
   if(readyPlants){
    if(!views.some(v=>RallyStage.insideLandscape(page,v)))continue;
    readyPlants[A].add(page);
   }
   if(!RallyStage.insideLandscape(page,visible))continue;
   e:for(let K=begin;K<end;K+=12){
    const jt=W[K],ut=W[K+1],nr=W[K+2],Gn=(jt-x.eye[0])**2+(ut-x.eye[1])**2;
    const model=stable?fixedTrees[A][K/12]:0;
    // Selected meshes are never distance-culled. Cheap distant small cards
    // can be omitted only outside the fully faded plus lookahead envelope.
    if(limited&&model===0&&Gn>=far*far)continue;
    const j=K/4;
    if(!RallyStage.insidePlant(visible,jt,ut,nr,sizes[j],sizes[j+2],sizes[j+1]))continue e;
    if(stable?model===0:true){
     for(let re=0;re<12;re++)Pe[P++]=W[K+re];
     Pe[P++]=card[0];Pe[P++]=card[1];Pe[P++]=card[2];
     const alpha=limited?RallyStage.coverage(Math.sqrt(Gn),fadeStart,far):1;
     Pe[P++]=A+alpha*.25;if(A<19)treeCards++;if(A<10)crownCards++;continue;
    }
    if(model<2){Oi[zi++]=K;continue}
    for(let re=0;re<12;re++)we[R++]=W[K+re];
   }
  }
  ct[3*A]=Hn*4;ct[3*A+1]=(R-Hn)/12;
  for(let K=0;K<zi;K++)for(let jt=Oi[K],ut=0;ut<12;ut++)we[R++]=W[jt+ut];
  ct[3*A+2]=(R-Hn)/12;
 }
 if(P>0&&(t.useProgram(b.p),M(b.u.vp,L),t.uniform1i(b.u.passKind,E),t.bindVertexArray(qt),t.bindBuffer(w,Yt),t.bufferSubData(w,0,Pe,0,P),(()=>{// Card instance attributes are locations 5–8, not the mesh locations 0–3.
 const bindCard=offset=>{for(let a=0;a<4;a++)t.vertexAttribPointer(5+a,4,t.FLOAT,false,64,offset+a*16);};
 // Four small crown boughs on compact, six on desktop; reflections
 // use the first two. Near the road, real mesh branches carry the detail.
 bindCard(0);if(crownCards)t.drawArraysInstanced(t.TRIANGLES,0,E===0?(l?36:48):24,crownCards);
 if(treeCards>crownCards){bindCard(crownCards*64);t.drawArraysInstanced(t.TRIANGLE_STRIP,0,10,treeCards-crownCards);}
 if(P/16>treeCards){bindCard(treeCards*64);t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,P/16-treeCards);}
 })(),t.useProgram(f.p)),R!==0){t.bindVertexArray(Ve),t.bindBuffer(w,He),t.bufferSubData(w,0,we,0,R);for(let A=0;A<Je.length;A++){let[N,z,Z]=be[A],de=ct[A*3],ht=ct[A*3+1],W=ct[A*3+2];if(W){for(let j=0;j<3;j++)t.vertexAttribPointer(5+j,4,t.FLOAT,!1,48,de+16*j);t.drawArraysInstanced(t.TRIANGLES,N,z,W),ht&&Z&&t.drawArraysInstanced(t.TRIANGLES,N+z,Z,ht)}}}}function zn(x){t.useProgram(x.p),t.bindVertexArray(null),t.drawArrays(t.TRIANGLES,0,3)}function kn(x,L,E){let R=$s.fromArray(L).invert().elements;for(let N=0;N<3;N++){let z=R[8+N]/R[11];for(let Z=0;Z<4;Z++)R[4*Z+N]-=z*R[4*Z+3]}t.enable(t.DEPTH_TEST);function A(N){t.useProgram(N.p),M(N.u.vp,L),t.uniform1i(N.u.passKind,E)}t.bindVertexArray(ce);
 if(worldRender){worldRender.draw(u,L,E);worldRender.drawPlants(f,b,L,E,x,worldPlantConfig);trafficRender?.draw(x,L,E);t.useProgram(p.p);M(p.u.skyRay,R);if(p.u.skyCapture)t.uniform1i(p.u.skyCapture,E);background(p);return;}
 const drawPlane=RallyStage.landscapePlanes(L,new Float64Array(24),E===0?(l?2.4:3.5):E===1?2.2:3.5);
 const retain=E===0&&(!readyHistory.length||x.t<readyHistory.at(-1).time||x.t-readyHistory.at(-1).time>.18);
 const planes=retain?RallyStage.preloadFrusta(L,x,e["course.json"],l):[drawPlane];
 const draw=(first,count)=>t.drawElements(t.TRIANGLES,count*1.5,t.UNSIGNED_INT,first*6);
 let road=landscape.road,land=landscape.land,readyPlants=null;
 // Resident geometry is always classified against the current view. Refresh
 // the retained one-second lookahead set at its original 0.18s cadence;
 // building unused duplicate prediction sets on intermediate frames was waste.
 if(retain){
  road=RallyStage.prepareLandscape(road,planes);land=RallyStage.prepareLandscape(land,planes);
  readyPlants=rootPages.map(()=>new Set());
  if(readyHistory.length&&x.t<readyHistory.at(-1).time)readyHistory.length=0;
  readyHistory.push({time:x.t,road,land,plants:readyPlants});
  while(readyHistory.length>1&&x.t-readyHistory[0].time>1.12)readyHistory.shift();
 }
 if(E!==2){A(d);RallyStage.drawLandscape(road,drawPlane,draw);}
 A(u);RallyStage.drawLandscape(land,drawPlane,draw);A(f);Qs(x,L,E,planes,readyPlants,drawPlane);
 t.useProgram(p.p);M(p.u.skyRay,R);if(p.u.skyCapture)t.uniform1i(p.u.skyCapture,E);background(p);
}
function background(program){
 // Sky/windshield occupy only pixels not already covered by opaque geometry.
 // Far depth, LEQUAL, and disabled writes preserve the untouched depth image.
 t.depthFunc(t.LEQUAL);t.depthMask(false);zn(program);t.depthMask(true);t.depthFunc(t.LESS);
}
function Bi(x,L){let E=m.u;t.useProgram(m.p),M(E.vp,x.view),t.bindVertexArray(he),t.enable(t.DEPTH_TEST);let R=0;for(let P=0;P<Le.length;P++){let A=Le[P];(P===3||P===11)===L&&(!x.fp||P!==2&&P!==10)&&(P>=6&&P<=9&&(M(E.bindPose,x.parts[P<8?1:P]),M(E.finger,x.parts[4+(P&1)])),M(E.model,x.parts[P===8||P===9?P-2:P]),t.uniform1i(E.groupID,P),t.drawElements(t.TRIANGLES,A,t.UNSIGNED_INT,R)),R+=4*A}}let cachedCabinEye=null;
function captureCabin(x){
 if(x.fp)return;
 let eye=x.probeOrigin;
 if(cachedCabinEye&&Math.hypot(...eye.map((v,i)=>v-cachedCabinEye[i]))<.045)return;
 cachedCabinEye=eye.slice();
 cabinAtlas.use();t.enable(t.DEPTH_TEST);t.useProgram(cabinCapture.p);
 t.bindVertexArray(he);M(cabinCapture.u.model,x.parts[0]);t.uniform1i(cabinCapture.u.groupID,0);
 for(let i=0;i<6;i++){
  t.viewport(i*wing,0,wing,wing);M(cabinCapture.u.vp,x.localProbeRays[i]);
  t.drawElements(t.TRIANGLES,Le[0],t.UNSIGNED_INT,0);
 }
 cabinAtlas.filter();
}
// Triple buffering: the display reads only two COMPLETE captures. A third
// receives two faces per frame, all from one pose/time. Publish after the
// sixth face and blend previous/current while the next complete set builds.
const probeParts=[Un,UnB,UnC],probeSlots=["probe","oldProbe","probeScratch"].map(key=>c.indexOf(key));
let probeOld=0,probeLive=0,probeBuild=1,phase=0,snapshot=null,origins=[null,null,null];
let je=null;
function advanceProbe(x,cut){
 if(cut||phase===0){
  if(x.chase){
   // Capture around the real external shell, not the moving driver's helmet.
   const centre=new C(0,0,.86).applyMatrix4(new O().fromArray(x.vehicle.model));
   const at=centre.toArray();
   snapshot={...x,eye:[...at,x.vel],probeWorldOrigin:at,
    rays:ul.map(face=>hl.clone().multiply(face.clone().setPosition(centre).invert()).elements)};
  }else snapshot={...x,eye:[...x.probeWorldOrigin,x.vel]};
 }
 let start=cut?0:phase,stop=cut?6:Math.min(6,phase+(x.chase?1:2)),dest=cut?0:probeBuild,texture=probeParts[dest];
 // Snapshot uniforms (including lighting, wind and billboard eye) must match
 // for every face even while the real car advances between scheduled passes.
 I(snapshot,probePrograms);texture.use(0,start===0);
 for(let face=start;face<stop;face++){
  t.viewport(face*We,0,We,We);kn(snapshot,snapshot.rays[face],1);
 }
 phase=stop;
 if(phase===6){
  texture.filter();origins[dest]=snapshot.probeWorldOrigin;phase=0;
  if(cut){probeOld=probeLive=0;probeBuild=1;}
  else{let free=probeOld===probeLive?3-probeLive-probeBuild:probeOld;probeOld=probeLive;probeLive=probeBuild;probeBuild=free;}
 }
 I(x);
 if(x.chase){
  const travel=!je||cut?0:Math.hypot(...x.probeWorldOrigin.map((v,i)=>v-je.probeWorldOrigin[i]));
  const blur=Math.min(.7,Math.max(x.vel,travel/Math.max(1/120,x.t-(je?.t||x.t)))/36);
  exterior.reflection(probeSlots[probeLive],probeSlots[probeOld],probeOld===probeLive?1:phase/6,We,blur,origins[probeOld],origins[probeLive]);
  return;
 }
 t.useProgram(m.p);
 t.uniform1i(m.u.probe,probeSlots[probeLive]);t.uniform1i(m.u.oldProbe,probeSlots[probeOld]);
 const travel=!je||cut?0:Math.hypot(...x.probeWorldOrigin.map((v,i)=>v-je.probeWorldOrigin[i]));
 // Filter width follows physical speed, not the number of frames the handset delivered.
 const speed=!je||cut?Math.abs(x.vel):Math.max(Math.abs(x.vel),travel/Math.max(1/120,x.t-je.t));
 t.uniform4f(m.u.probeBlend,probeOld===probeLive?1:phase/6,We,wing,Math.min(1.15,speed/12));
 M(m.u.reflectionBody,x.chassis);M(m.u.liveReflectionView,x.view);
 t.uniform4f(m.u.previousOrigin,...origins[probeOld],1);t.uniform4f(m.u.currentOrigin,...origins[probeLive],1);
}
let photoExposure=null;const syncYielding=worldMode?()=>{}:RallyBarriers.propRenderer(t,earthVBO,e["earth.raw"]);function js(x){syncYielding(x);if(worldRender)worldRender.prepare(x);if(x.replayReset)At.first=undefined;if(worldMode)At.intensity=x.weather.rain+x.weather.snow*.20;let L=x.chase?null:At.advance(x.t,x.vel,x.drive[2]);
 solar.update(x);
 const cut=!!x.replayReset||!je||x.t<je.t||x.t-je.t>.40||Math.hypot(...x.probeWorldOrigin.map((v,i)=>v-je.probeWorldOrigin[i]))>6;
 if(x.chase){
  exterior.prepare(x);advanceProbe(x,cut||!je?.chase);
  if(!terrain||["fir","wal","swe","alp"].includes(terrain.typ)){Qe.use();kn(x,x.mirror,2);Qe.filter()}
  Nn.use(0,!0,resolution.msaa,!0);kn(x,x.world,0);exterior.paint(x,solar.matrix,cut||!je?.chase);
 }else{
 Js(x);captureCabin(x);
 advanceProbe(x,cut||!!je?.chase);if(!terrain||["fir","wal","swe","alp"].includes(terrain.typ)){Qe.use();kn(x,x.mirror,2);Qe.filter()}
 It.use();kn(x,x.world,0);Ni.use();Bi(x,!0);
 if(!dryDrops){Fn.use(.5);t.disable(t.DEPTH_TEST);t.useProgram(g.p);t.bindVertexArray(Zt);t.bindBuffer(w,Kt);
  if(L.length){t.bufferSubData(w,0,L);t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,L.length/8);}
  Fn.filter();
 }
 Nn.use(0,!0,resolution.msaa);Bi(x,!1);t.useProgram(_.p);M(_.u.vp,x.view);background(_);
}Nn.filter(),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,ot,lt),t.disable(t.DEPTH_TEST),(t.useProgram(tracking.p),t.uniform1i(tracking.u.cinematic,x.cinematic?1:x.roof?2:0));
 const output=x.chase?tracking:y,night=x.weather?x.weather.daylight<.11:terrain?.typ==="alp";
 photoExposure=photoExposureStep(photoExposure,x,night,cut);
 const focus=photoFocusDepth(x),blur=Math.max(1.25,Math.min(l?3.1:5.2,Math.min(ot,lt)*.008));
 t.useProgram(output.p);
 if(worldMode)RallyWorldWeather.uniforms(t,output.u,x.weather);
 t.uniform4f(output.u.photoOptics,Math.pow(2,photoExposure.ev/2.2),night?1:0,focus,blur);
 zn(output);je=x;Bn++;}return{paint:js,cpu:s,resize:$t,scale(x){On!==x&&(On=x,resolution={...resolution,scale:x},$t())},observe(ms){const next=rallyResolutionStep(resolution,ms,o,s,preferSharp),changed=next.msaa!==resolution.msaa;if(changed&&!next.msaa)next.scale=Math.min(next.scale,Math.round(100*renderW/Math.max(1,ot))/100);resolution=next;if(On!==next.scale||changed){On=next.scale;$t()}},error:()=>t.getError(),get stats(){return{width:ot,height:lt,renderWidth:renderW,renderHeight:renderH,renderScale:On,msaa:resolution.msaa?(je?.chase?Nn.chaseSamples:Nn.samples):0,cpu:s,hdr,probes:Bn,drops:At.beads.length,...(worldRender?{world:worldRender.stats}:{})}}}}// The original no-metadata Fir Pass intentionally keeps its V7 mix bit for bit.
function rallyStageTyres(stage,d){
 if(stage?.world){const m=stage.worldMaterial||RallyWorld.materials.tarmac;return {wet:m.wet,rough:m.rough,soft:m.soft};}if(!stage||stage.typ==='fir'||typeof RallyStage==='undefined')return null;
 const m=RallyStage.surface(stage,Number.isFinite(d)?d:0);
 const cap=x=>Math.min(1,Math.max(0,x)),g=Number.isFinite(m.grip)?m.grip:1,r=Number.isFinite(m.rough)?m.rough:0;
 let rough=r,soft=0;
 if(stage.typ==='por')rough*=cap((.95-g)/.22); // the actual tarmac link, not a fixed gravel label
 else if(stage.typ==='swe'){rough*=.16;soft=.83+.12*cap((.57-g)/.15);}
 else if(stage.typ==='alp'){rough*=.22;soft=.84*cap((.94-g)/.55);}
 else if(stage.typ==='ger')rough*=.42*cap((.99-g)/.15);
 return {wet:stage.rain===false?0:1,rough:cap(rough),soft:cap(soft)};
}
// Native fallback for browsers that block worklets. Oscillators and looped
// buffers run on the audio thread even when the graphics/main thread stalls.
class RallyNativeAudio{
 constructor(c){
  this.ctx=c;this.out=c.createGain();this.out.gain.value=1;this.nodes=[];this.parts=[];
  this.gear=null;this.serial=0;this.landingSerial=0;this.boost=0;this.armed=false;this.prevPedal=0;this.lastTime=-1;
  this.lastRelease=-1;this.automation=new Map();
  const wire=(node,to)=>{node.connect(to);this.parts.push(node);return node;};
  const gain=(src,amt,dest=this.drive)=>{const n=c.createGain();n.gain.value=amt;src.connect(n);return wire(n,dest);};
  this.duck=wire(c.createGain(),this.out);this.duck.gain.value=1;
  this.drive=wire(c.createGain(),this.duck);this.drive.gain.value=1;
  const filter=(src,mode,hz,q)=>{const f=c.createBiquadFilter();f.type=mode;f.frequency.value=hz;f.Q.value=q;src.connect(f);this.parts.push(f);return f;};
  const osc=(f,terms)=>{
   const o=c.createOscillator();o.frequency.value=f;
   if(terms){const k=1+Math.max(...terms.map(x=>x[0])),re=new Float32Array(k),im=re.slice();
    for(const [j,g,p=0] of terms){re[j]=g*Math.sin(p);im[j]=g*Math.cos(p);}
    o.setPeriodicWave(c.createPeriodicWave(re,im,{disableNormalization:true}));}
   this.nodes.push(o);return o;
  };
  // The first four-cylinder firing order is four times the oscillator fundamental:
  // rpm/120 * 4 = rpm/30. The intake shares this oscillator's phase and timeline.
  this.motor=osc(1250/120,[[1,.27],[2,.39],[4,.71],[8,.192,.1],[12,.277,.45],[16,.156,.70],[20,.091,.49],[24,.082,.24]]);
  this.ex=filter(this.motor,'lowpass',820,.71);
  this.motorGain=gain(this.ex,.112);
  this.intake=osc(1250/120,[[8,.22,-.12],[12,.31,.21],[16,.35,-.39],[20,.27,.57],[24,.22,.76],[28,.18,-.34],[32,.14,.28],[36,.085,-.53],[10,.10,.45],[14,.065,.21]]);
  const intLP=filter(this.intake,'lowpass',3030,.66);
  this.intakeGain=gain(intLP,0);this.blipGain=gain(intLP,0,this.duck);
  this.mesh=osc(270,[[1,.77],[2,.14,.07],[3,.048,.27]]);this.meshGain=gain(this.mesh,0);
  this.turbo=osc(1010,[[1,1],[2,.13,.15]]);this.turboGain=gain(this.turbo,0);
  this.bump=osc(49);this.bumpGain=gain(this.bump,0,this.out);this.landingThump=gain(this.bump,0,this.out);
  this.click=osc(352,[[1,.69],[2,.15],[3,.095,.42]]);this.clickGain=gain(this.click,0,this.out);
  const count=Math.max(1024,Math.round(c.sampleRate)),b=c.createBuffer(1,count,c.sampleRate),noise=b.getChannelData(0);
  let seed=72,s=0;for(let i=0;i<count;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;noise[i]=seed/2147483648-1;}
  // Two periodic passes settle V9's road-bed filter at both sides of the native loop.
  const coeff=1-Math.exp(-3700/c.sampleRate);for(let i=0;i<count;i++)s+=(noise[i]-s)*coeff;
  for(let i=0;i<count;i++){s+=(noise[i]-s)*coeff;noise[i]=s;}
  this.wind=c.createBufferSource();this.wind.buffer=b;this.wind.loop=true;this.nodes.push(this.wind);this.roadGain=gain(this.wind,.045,this.out);
  const gravel=filter(this.wind,'highpass',300,.47);this.gravelGain=gain(gravel,0,this.out);
  const spool=filter(this.wind,'bandpass',2450,.75),metal=filter(this.wind,'bandpass',1460,.78);
  this.landingSlap=gain(metal,0,this.out);this.spoolGain=gain(spool,0);this.flutterGain=gain(metal,0,this.duck);this.popGain=gain(metal,0,this.duck);
  this.flutterTone=gain(this.turbo,0,this.duck);
  // Short cabin returns on the drivetrain only. Stage weather/road is not recolored.
  const refl=filter(this.drive,'lowpass',1720,.60);
  for(const [s,a] of [[.013,.062],[.032,.039]]){
   const delay=c.createDelay(.05);delay.delayTime.value=s;refl.connect(delay);this.parts.push(delay);gain(delay,a,this.duck);
  }
  const startAt=c.currentTime;for(const o of this.nodes)o.start(startAt);
 }
 connect(gain){this.out.connect(gain);}
 envelope(p,now,events){
  if(typeof p.cancelAndHoldAtTime==='function')p.cancelAndHoldAtTime(now);else p.cancelScheduledValues(now);
  for(const [after,v,tau] of events)p.setTargetAtTime(v,now+after,tau);
 }
 write(d,now=this.ctx.currentTime){
  const bounded=(v,lo,hi,def)=>Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):def;
  const target=(p,v,t=.040,eps=.00001)=>{
   const old=this.automation.get(p);if(old===undefined||Math.abs(v-old)>eps){
    p.setTargetAtTime(v,now,t);this.automation.set(p,v);
   }
  };
  if(!d.active){this.gear=null;this.serial=d.hitSerial;this.landingSerial=d.landingSerial||0;this.armed=false;this.prevPedal=0;this.boost=0;this.lastTime=-1;return;}
  const sm=d.sampleMix||{},sEngine=1-bounded(sm.engine,0,1,0),sWhine=1-bounded(sm.whine,0,1,0),sRelease=1-bounded(sm.release,0,1,0),sTurbo=1-bounded(sm.turbo,0,1,0);
  const speed=Math.min(2.2,Math.abs(bounded(d.vel,-200,200,0))*.029),rpm=bounded(d.rpm,450,9200,1250);
  const gas=d.shift>.04?.08:bounded(d.gas,0,1,0),gear=bounded(d.gear,-1,6,1),sr=bounded(d.hitSerial,0,1e12,0);
  const delta=this.lastTime>=0?Math.max(0,Math.min(1,now-this.lastTime)):1/60;this.lastTime=now;
  const rev01=Math.max(0,Math.min(1,(rpm-4400)/4000)),s=Math.min(1.45,speed),turns=rpm/60;
  const b=gas*Math.max(0,Math.min(1,(rpm-2500)/3800))*Math.min(1,s*2);
  this.boost+=(b-this.boost)*(1-Math.exp(-delta*(b>this.boost?8.2:7.1)));
  const pressure=this.boost*this.boost;
  target(this.motor.frequency,rpm/120,.038,.006);target(this.intake.frequency,rpm/120,.038,.006);
  target(this.ex.frequency,820+360*gas,.04,.6);
  target(this.motorGain.gain,(.104+.118*gas+.019*rev01)*sEngine);
  target(this.intakeGain.gain,rev01*(.009+.094*gas)*sEngine);
  target(this.mesh.frequency,105+(7.55+.055*Math.abs(gear))*turns+100*s,.031,.08);
  target(this.meshGain.gain,Math.min(1,s*1.65)*(.019+.038*gas+.011*rev01)*sWhine);
  target(this.turbo.frequency,1020+1120*this.boost+2.25*turns+22*s,.027,.16);
  target(this.turboGain.gain,.039*pressure*sTurbo);target(this.spoolGain.gain,.36*pressure*sTurbo);
  const m=d.tyres;let roadLevel=.050+.215*speed;
  if(m)roadLevel=(roadLevel-(1-m.wet)*(.041+.061*speed))*(1-.65*m.soft);
  const ground=d.airborne?.055:1;
  target(this.roadGain.gain,roadLevel*ground,d.airborne?.035:m?.10:.045);
  target(this.gravelGain.gain,Math.min(1.65,speed)*(m?.rough||0)*.66*ground,d.airborne?.035:.10);
  const changing=this.gear!==null&&gear!==this.gear,hit=this.gear!==null&&sr>this.serial,E=(p,arr)=>this.envelope(p,now,arr);
  const landingSerial=bounded(d.landingSerial,0,1e12,0);
  if(this.gear!==null&&landingSerial>this.landingSerial){
   const strength=bounded(d.landingImpact/7,.09,1,.22);
   E(this.landingThump.gain,[[0,.43*strength,.007],[.034,0,.071],[.112,.082*strength,.012],[.139,0,.042]]);
   E(this.landingSlap.gain,[[0,.30*strength,.005],[.025,0,.038]]);
   if(!hit)E(this.duck.gain,[[0,1-.16*strength,.009],[.035,1,.075]]);
  }
  this.landingSerial=landingSerial;
  if(changing||hit){
   const a=hit?.19:.085;E(this.bumpGain.gain,[[0,a,.010],[.022,0,.043]]);
   E(this.clickGain.gain,[[0,hit?.070:.045,.006],[.014,0,.023]]);
  }
  if(changing){
   // Acoustic unloading only. Speed and the physical 164 ms shift window are owned by the car.
   E(this.drive.gain,[[0,.49,.008],[.086,.72,.026],[.12,1,.029]]);
   if(gear>0&&this.gear>0&&gear<this.gear&&speed>.16&&rpm>3450&&sEngine>.025){
    E(this.blipGain.gain,[[0,.13*(.68+.32*rev01),.013],[.038,.106*(.68+.32*rev01),.014],[.080,0,.022]]);
   }
  }
  if(hit)E(this.duck.gain,[[0,.84,.009],[.030,1,.072]]);
  if(gas>.68&&this.boost>.33&&rpm>3700&&speed>.13)this.armed=true;
  if(this.armed&&this.prevPedal>=.45&&gas<.45&&now-this.lastRelease>.22&&sRelease>.05){
   const a=Math.min(1,.33+this.boost*.77);this.armed=false;this.lastRelease=now;
   E(this.flutterGain.gain,[[0,.79*a,.006],[.013,0,.008],[.041,.55*a,.005],[.054,0,.010],[.088,.34*a,.006],[.103,0,.013],[.145,.12*a,.006],[.160,0,.017]]);
   E(this.flutterTone.gain,[[0,.046*a,.006],[.013,0,.010],[.043,.019*a,.006],[.056,0,.015]]);
   if(!changing&&d.shift<=.04&&rpm>4250&&speed>.22){
    E(this.popGain.gain,[[.047,.76*a,.005],[.059,0,.011],[.115,.34*a,.005],[.127,0,.012]]);
   }
  }
  this.prevPedal=gas;this.gear=gear;this.serial=sr;
 }
 stop(){for(const n of this.nodes){try{n.stop();n.disconnect();}catch{}}for(const n of this.parts){try{n.disconnect();}catch{}}this.out.disconnect();}
}

/* RECORDED_DRIVETRAIN */
// Profile data is generated from the user's WAV files. Demo runs are provenance
// only, never full backing tracks mixed under arbitrary gameplay.
const rallyRecordedProfiles={"works":{"name":"Impreza / Works Sedan","tracks":[{"name":"antilag_bang_1","kind":"bang","source":"antilag_bang_1.wav","source_sha256":"570095180270e09899073029673913a8d60db90a338a9eb6014abb79f57abdd3","duration":0.34997732426303857,"rate":44100,"asset":"works-antilag_bang_1-109b23a840d2.wav","rms":0.25594394344802857,"peak":0.891204833984375,"loop":false,"frames":15434,"sha256":"8e807d182abf860510a84c185452be10b70f6fd35f3faf73ee1a8ec064c59b67","join":0.0},{"name":"antilag_bang_2","kind":"bang","source":"antilag_bang_2.wav","source_sha256":"28ff75e8ace56d967f7fb3ee0f504f726c5bb93e23dca805b053d8e17e04e01c","duration":0.34997732426303857,"rate":44100,"asset":"works-antilag_bang_2-0cc20ac3dbaa.wav","rms":0.2666710100878943,"peak":0.891204833984375,"loop":false,"frames":15434,"sha256":"de7206033b54c3b0446988c65b5cb3c3a865f051098adc5953d485ddfad72957","join":0.0},{"name":"antilag_bang_3","kind":"bang","source":"antilag_bang_3.wav","source_sha256":"c54778c03e31aaed677ff3d0467e515bbc922e380c59ad16ba66b338fd9130b2","duration":0.34997732426303857,"rate":44100,"asset":"works-antilag_bang_3-74e26a1e72d5.wav","rms":0.24843200549857497,"peak":0.891204833984375,"loop":false,"frames":15434,"sha256":"2ef18b6acfa33ca3c0188d29bc9e6c29d5cddff365f163c1516cdc1c526f7fc6","join":0.0},{"name":"antilag_bang_4","kind":"bang","source":"antilag_bang_4.wav","source_sha256":"3bd056bc7b3e270a4d064cbed182d651b75dd50a86e193385c5f1d983881c1f1","duration":0.34997732426303857,"rate":44100,"asset":"works-antilag_bang_4-cb824766d9c0.wav","rms":0.2733029412679824,"peak":0.891204833984375,"loop":false,"frames":15434,"sha256":"7ed6bec6595f9c99146b66c844b43bb24520997a568dd886a35e728462684b14","join":0.0},{"name":"blowoff_flutter","kind":"flutter","source":"blowoff_flutter.wav","source_sha256":"2272403e0f38e81622b820a775c2165d8f3774f09c8a41bf44b8fdebf514bb6c","duration":0.6999773242630386,"rate":44100,"asset":"works-blowoff_flutter-5c83590b2a45.wav","rms":0.053128917330870704,"peak":0.707916259765625,"loop":false,"frames":30869,"sha256":"af4dd0e19e711dd6b85404185cde42f7f8953681a50ab1a8ca68284bc41c2ce2","join":0.0},{"name":"blowoff_psh","kind":"psh","source":"blowoff_psh.wav","source_sha256":"fa9b407c661e1041a2cf56af2c73bafb37a45aec7c41ac89d3fa79aa93feb021","duration":0.45,"rate":44100,"asset":"works-blowoff_psh-7a9d7a48b481.wav","rms":0.08268258464543403,"peak":0.707916259765625,"loop":false,"frames":19845,"sha256":"78c81c1fa3859f9e994aeed8a44587f02b05435392a9a253b9d661a458e3d14b","join":0.0},{"name":"demo_rally_run","kind":"reference","source":"demo_rally_run.wav","source_sha256":"6b7dd6a45f936651a21cfd392f38d53ccfdfa704a9809bb669b315cedee9dbb6","duration":13.89997732426304,"rate":44100},{"name":"derived_power_5500","kind":"power","source":"demo_rally_run.wav","source_sha256":"6b7dd6a45f936651a21cfd392f38d53ccfdfa704a9809bb669b315cedee9dbb6","duration":0.33,"rate":44100,"rpm":5451,"excerpt_s":[5.48,5.81],"guide_rpm":[4980,5900],"measured_rpm":5451.5,"pitch_ridge_median_error_pct":0.308,"pitch_span_ratio":[0.9143333410986695,1.0856548858430057],"harmonic_contrast":0.872,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":946,"phase_rotation_frames":570,"asset":"works-derived_power_5500-9373311110a6.wav","rms":0.43651046590201675,"peak":0.8070420104267317,"loop":true,"frames":13607,"sha256":"27873c3665307cb9cb057119122c2655ff1b69a00e0081b5f57f86e41b152fb8","join":4.8374777099069455e-05},{"name":"derived_power_6500","kind":"power","source":"demo_rally_run.wav","source_sha256":"6b7dd6a45f936651a21cfd392f38d53ccfdfa704a9809bb669b315cedee9dbb6","duration":0.37,"rate":44100,"rpm":6540,"excerpt_s":[7.24,7.61],"guide_rpm":[6250,6860],"measured_rpm":6540.44,"pitch_ridge_median_error_pct":0.293,"pitch_span_ratio":[0.9632220058909631,1.0367734861732512],"harmonic_contrast":0.819,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":962,"phase_rotation_frames":1415,"asset":"works-derived_power_6500-55c184e1dd79.wav","rms":0.42217526509006015,"peak":0.8440230547837062,"loop":true,"frames":15355,"sha256":"d28880d69b76c2d4647dae8214003c20f8a740657a18f052de583fae601abc48","join":2.283715562784172e-05},{"name":"derived_power_7100","kind":"power","source":"demo_rally_run.wav","source_sha256":"6b7dd6a45f936651a21cfd392f38d53ccfdfa704a9809bb669b315cedee9dbb6","duration":0.39,"rate":44100,"rpm":7097,"excerpt_s":[9.73,10.12],"guide_rpm":[6930,7270],"measured_rpm":7096.51,"pitch_ridge_median_error_pct":0.219,"pitch_span_ratio":[0.9743148754582031,1.0256821377257568],"harmonic_contrast":0.669,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":838,"phase_rotation_frames":1192,"asset":"works-derived_power_7100-587549c1756e.wav","rms":0.41860093093848283,"peak":0.8500370132957404,"loop":true,"frames":16361,"sha256":"0b1b8c1d93f3daae7efe642d469bedc78ffad70e5a0bebd18973d50bc01791af","join":2.1414459211216777e-05},{"name":"idle_loop","kind":"idle","source":"idle_loop.wav","source_sha256":"097482e958d297f1a6393b4490305c2b35dffd0ab307ffa2f4fbe7ed4b04e6d4","duration":4.0,"rate":44100,"rpm":1250,"overlap_frames":818,"phase_rotation_frames":13,"asset":"works-idle_loop-d5ee66b7602e.wav","rms":0.14886617385389417,"peak":0.50115966796875,"loop":true,"frames":175582,"sha256":"8cb54d1fadbe0ee61ba40eb62e5ceca3e6c91ccd332afb843d0043f4c89cba65","join":0.0},{"name":"launch_limiter_loop","kind":"limiter","source":"launch_limiter_loop.wav","source_sha256":"e3bd9c9c1532d1ed97e7a365347385639f150946523b9536b16804f8ee19fb40","duration":2.0,"rate":44100,"rpm":4500,"overlap_frames":794,"phase_rotation_frames":235,"asset":"works-launch_limiter_loop-9aa538c59003.wav","rms":0.25112563742849875,"peak":0.891204833984375,"loop":true,"frames":87406,"sha256":"35d3a70d1cd9a14da9e133de2cffe155fdbf8c320696f8da8d3a458eb86ed4f9","join":0.0},{"name":"off_throttle_2500_loop","kind":"coast","source":"off_throttle_2500_loop.wav","source_sha256":"caaf282f01d36a837b53235d20606ac92e33f18ae7d0b5656585708754aee901","duration":2.9760090702947846,"rate":44100,"rpm":2500,"overlap_frames":1170,"phase_rotation_frames":560,"asset":"works-off_throttle_2500_loop-1c6671e4fede.wav","rms":0.1772502318211367,"peak":0.4466552734375,"loop":true,"frames":130072,"sha256":"9404ebc45ca3cd86aa11c4a92b44790729d3cd1c421b4187ec5ad8e5d8b9774d","join":0.0},{"name":"derived_coast_4100","kind":"coast","source":"demo_rally_run.wav","source_sha256":"6b7dd6a45f936651a21cfd392f38d53ccfdfa704a9809bb669b315cedee9dbb6","duration":0.3099999999999987,"rate":44100,"rpm":4056,"excerpt_s":[11.47,11.78],"guide_rpm":[4400,3800],"measured_rpm":4056.37,"pitch_ridge_median_error_pct":0.24,"pitch_span_ratio":[0.9339498207625588,1.0660598434673378],"harmonic_contrast":1.052,"source_rms_window_ratio":1.211,"source_rpm_fall":[4324.33,3788.41],"edit":"varispeed glide compensation and circular overlap from original decelerating demo","overlap_frames":1006,"phase_rotation_frames":529,"asset":"works-derived_coast_4100-77445ae90b27.wav","rms":0.19534733455707212,"peak":0.4788670105532496,"loop":true,"frames":12665,"channels":1,"sha256":"2358b8371e13b102413cfb5de6f7a7fee424642ef362e5a9ab64ab16354fad0b","join":7.42380493679029e-06},{"name":"derived_coast_3400","kind":"coast","source":"demo_rally_run.wav","source_sha256":"6b7dd6a45f936651a21cfd392f38d53ccfdfa704a9809bb669b315cedee9dbb6","duration":0.3000000000000007,"rate":44100,"rpm":3383,"excerpt_s":[11.87,12.17],"guide_rpm":[3700,3200],"measured_rpm":3383.08,"pitch_ridge_median_error_pct":0.258,"pitch_span_ratio":[0.9232599432640659,1.0767516594055344],"harmonic_contrast":0.951,"source_rms_window_ratio":1.291,"source_rpm_fall":[3642.73,3123.42],"edit":"varispeed glide compensation and circular overlap from original decelerating demo","overlap_frames":794,"phase_rotation_frames":708,"asset":"works-derived_coast_3400-c941a064781b.wav","rms":0.21897334540835559,"peak":0.5290466516439285,"loop":true,"frames":12436,"channels":1,"sha256":"8f0204fa624139668eaaeb5e6f09da1fb71aabc391c66cbfa8823b0da6eead37","join":7.3723103277134605e-06},{"name":"derived_coast_2900","kind":"coast","source":"demo_rally_run.wav","source_sha256":"6b7dd6a45f936651a21cfd392f38d53ccfdfa704a9809bb669b315cedee9dbb6","duration":0.3000000000000007,"rate":44100,"rpm":2900,"excerpt_s":[12.17,12.47],"guide_rpm":[3100,2750],"measured_rpm":2900.23,"pitch_ridge_median_error_pct":0.506,"pitch_span_ratio":[0.9168707685630634,1.0831418001142028],"harmonic_contrast":0.737,"source_rms_window_ratio":1.297,"source_rpm_fall":[3141.36,2659.1],"edit":"varispeed glide compensation and circular overlap from original decelerating demo","overlap_frames":866,"phase_rotation_frames":539,"asset":"works-derived_coast_2900-5b3d2fe61ae1.wav","rms":0.22418851022776567,"peak":0.4599065399727503,"loop":true,"frames":12364,"channels":1,"sha256":"b43407337246faae37f2ac5a703ece2cc47f09e16bccc95776fcffc8d31a46ae","join":4.098099746774331e-07}]},"a3":{"name":"Audi A3 (five-cylinder)","tracks":[{"name":"antilag_bang_1","kind":"bang","source":"antilag_bang_1(1).wav","source_sha256":"6d43c6d77365adbaf0967d5a83780a3b274d5ae79676d23dc328a3f0e2e8c1b1","duration":0.34997732426303857,"rate":44100,"asset":"a3-antilag_bang_1-618ca6c561a0.wav","rms":0.2063032061674473,"peak":0.888275146484375,"loop":false,"frames":15434,"sha256":"e4e6700c3d350d3be2f9a7f23e500fdadf249c753ff8e6cfad31d397ff5b5104","join":0.0},{"name":"antilag_bang_2","kind":"bang","source":"antilag_bang_2(1).wav","source_sha256":"e5d8f6fc70811cbadd212fa0365e5878dd73f7206274f3b653a90e4c5f6ebf55","duration":0.34997732426303857,"rate":44100,"asset":"a3-antilag_bang_2-f28149ac32c9.wav","rms":0.21238748296838045,"peak":0.891204833984375,"loop":false,"frames":15434,"sha256":"8f469f4269e4ae1891323caf61634346ecf43cb7705121c8738ab9710951ec6d","join":0.0},{"name":"antilag_bang_3","kind":"bang","source":"antilag_bang_3(1).wav","source_sha256":"c1b8c5e6fe25953d75d1bad2ecf00c35df17dfcf0231a7c973d9ca9eb72321a0","duration":0.34997732426303857,"rate":44100,"asset":"a3-antilag_bang_3-11b01a5c5eea.wav","rms":0.19307886100723665,"peak":0.891204833984375,"loop":false,"frames":15434,"sha256":"bb8fea12dd8e7c62ae317e9abb13b1a038944d842f7fd207cf36ec45d629dc57","join":0.0},{"name":"antilag_bang_4","kind":"bang","source":"antilag_bang_4(1).wav","source_sha256":"286fba2399215a6f483e5a4fa6a5946520d2da6f177155685274cfad04a5a5a9","duration":0.34997732426303857,"rate":44100,"asset":"a3-antilag_bang_4-a07fba7fb69d.wav","rms":0.22649543820556592,"peak":0.891204833984375,"loop":false,"frames":15434,"sha256":"d28fee0969715cfc66dec0671d9b0b37bfd2893447eccca16f35b67c76a9f42c","join":0.0},{"name":"audi_a3_five_demo","kind":"reference","source":"audi_a3_five_demo.wav","source_sha256":"5efad8ab030b806b2a070aeedccf39b413ac65f8e385c35e9f41270031f2e6b2","duration":13.279931972789116,"rate":44100},{"name":"derived_power_5700","kind":"power","source":"audi_a3_five_demo.wav","source_sha256":"5efad8ab030b806b2a070aeedccf39b413ac65f8e385c35e9f41270031f2e6b2","duration":0.3,"rate":44100,"rpm":5711,"excerpt_s":[4.46,4.76],"guide_rpm":[4930,6200],"measured_rpm":5711.14,"pitch_ridge_median_error_pct":0.356,"pitch_span_ratio":[0.8985907359447122,1.1013939338566396],"harmonic_contrast":0.699,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":1102,"phase_rotation_frames":1180,"asset":"a3-derived_power_5700-d69aaf468560.wav","rms":0.368183572817838,"peak":0.7630022372778533,"loop":true,"frames":12128,"sha256":"16e7a572ff52b129a212071f4ee044f19b263d7e21e9ab9d26c916d548e65a02","join":1.5944926705868667e-05},{"name":"derived_power_6400","kind":"power","source":"audi_a3_five_demo.wav","source_sha256":"5efad8ab030b806b2a070aeedccf39b413ac65f8e385c35e9f41270031f2e6b2","duration":0.33,"rate":44100,"rpm":6448,"excerpt_s":[6.48,6.81],"guide_rpm":[6200,6820],"measured_rpm":6448.47,"pitch_ridge_median_error_pct":0.469,"pitch_span_ratio":[0.9593919450566476,1.0406024742307924],"harmonic_contrast":0.563,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":1046,"phase_rotation_frames":1124,"asset":"a3-derived_power_6400-107880f92451.wav","rms":0.37126181711130657,"peak":0.8244919214694651,"loop":true,"frames":13507,"sha256":"708e9a9e8a0a97b8b3cbd69a5cb3b1c93e7ce9b551b23e04328181bc9a1f6275","join":4.704403888133868e-05},{"name":"derived_power_7300","kind":"power","source":"audi_a3_five_demo.wav","source_sha256":"5efad8ab030b806b2a070aeedccf39b413ac65f8e385c35e9f41270031f2e6b2","duration":0.29,"rate":44100,"rpm":7282,"excerpt_s":[7.0,7.29],"guide_rpm":[7040,7450],"measured_rpm":7282.43,"pitch_ridge_median_error_pct":0.362,"pitch_span_ratio":[0.9819943058252736,1.0180028783651756],"harmonic_contrast":0.547,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":1178,"phase_rotation_frames":538,"asset":"a3-derived_power_7300-6a0f3a1ea0cd.wav","rms":0.36864745993907533,"peak":0.8029687083968404,"loop":true,"frames":11611,"sha256":"fbd7095c1197ebb32a420c850f96423cac220fb4655c446fe7d1bdfa085df5cc","join":0.00010248202215815128},{"name":"blowoff_flutter","kind":"flutter","source":"blowoff_flutter(1).wav","source_sha256":"c0d0118e3e11313d057e2a458a4a5fc75e596e22f9745585717994294bdb4901","duration":0.65,"rate":44100,"asset":"a3-blowoff_flutter-17ea2108d369.wav","rms":0.03805809618388029,"peak":0.707916259765625,"loop":false,"frames":28665,"sha256":"07e1bda50baca6ca5c46e2b95aba01124e41dfe0d2fb959ab09c8326ec90f147","join":0.0},{"name":"blowoff_psh","kind":"psh","source":"blowoff_psh(1).wav","source_sha256":"307b67690ef202279314221ff01c2386dd7d8e8c78706c875e56b28a1b6f14f1","duration":0.4,"rate":44100,"asset":"a3-blowoff_psh-23eee99ad133.wav","rms":0.09543168639201043,"peak":0.707916259765625,"loop":false,"frames":17640,"sha256":"d9b327d82fadb899769a69bac31962fcb80e0f3c6c64fcd6b91014d09294862f","join":0.0},{"name":"gearbox_whine_loop","kind":"gearbox","source":"gearbox_whine_loop.wav","source_sha256":"99e3e144830dfc7aeadb196215a606549fdc9fdfecd7de878a70d20ecd25c2a5","duration":2.0,"rate":44100,"overlap_frames":882,"phase_rotation_frames":5,"asset":"a3-gearbox_whine_loop-16f40d0243b9.wav","rms":0.2263870606586349,"peak":0.35479736328125006,"loop":true,"frames":87318,"sha256":"a5ffb4400fa4332ddd37ea1ac612eb639da72a709163f97ebad7dd6b90497da9","join":0.00299072265625},{"name":"idle_loop","kind":"idle","source":"idle_loop(1).wav","source_sha256":"61be13d3333eb4513ac4eb07af43deb6c38d14a100ae5f483c3b13be41944cd0","duration":3.978956916099773,"rate":44100,"rpm":1250,"overlap_frames":1062,"phase_rotation_frames":246,"asset":"a3-idle_loop-f6b081ce76e0.wav","rms":0.1743912235991629,"peak":0.50115966796875,"loop":true,"frames":174410,"sha256":"b362415a7600bfc497ff6b8acf77c81b1d3d232db89724ad608c5f9f2ff6f1a1","join":0.0},{"name":"launch_limiter_loop","kind":"limiter","source":"launch_limiter_loop(1).wav","source_sha256":"c9b08cb49ba75ab8dbd8fe76a89174fad373b2e99e065bb049ac1fd72b958e1a","duration":2.0,"rate":44100,"rpm":5000,"overlap_frames":902,"phase_rotation_frames":897,"asset":"a3-launch_limiter_loop-2317763ad57a.wav","rms":0.21924436156478594,"peak":0.891204833984375,"loop":true,"frames":87298,"sha256":"262ad0e2f97ee4bf38690c0f566d31f8bb06f9916820cdf91086fa3db5c30d2e","join":3.0517578125e-05},{"name":"derived_coast_3900","kind":"coast","source":"audi_a3_five_demo.wav","source_sha256":"5efad8ab030b806b2a070aeedccf39b413ac65f8e385c35e9f41270031f2e6b2","duration":0.29999999999999893,"rate":44100,"rpm":3943,"excerpt_s":[12.14,12.44],"guide_rpm":[4100,3500],"measured_rpm":3943.28,"pitch_ridge_median_error_pct":1.725,"pitch_span_ratio":[0.8490493791012896,1.150973443792707],"harmonic_contrast":0.607,"source_rms_window_ratio":1.493,"source_rpm_fall":[4538.61,3347.95],"edit":"varispeed glide compensation and circular overlap from original decelerating demo","overlap_frames":1418,"phase_rotation_frames":1446,"asset":"a3-derived_coast_3900-8448daa59d22.wav","rms":0.13203260606450995,"peak":0.34493916552518994,"loop":true,"frames":11812,"channels":1,"sha256":"c0e2e04fadf2837bcbca418aba06bb784ce4e85122519096cd56a01da8735bb7","join":0.0},{"name":"derived_coast_2700","kind":"coast","source":"audi_a3_five_demo.wav","source_sha256":"5efad8ab030b806b2a070aeedccf39b413ac65f8e385c35e9f41270031f2e6b2","duration":0.3200000000000003,"rate":44100,"rpm":2713,"excerpt_s":[12.7,13.02],"guide_rpm":[3100,2600],"measured_rpm":2713.33,"pitch_ridge_median_error_pct":0.994,"pitch_span_ratio":[0.9023712278697396,1.09764261036869],"harmonic_contrast":0.517,"source_rms_window_ratio":1.364,"source_rpm_fall":[2978.26,2448.39],"edit":"varispeed glide compensation and circular overlap from original decelerating demo","overlap_frames":1290,"phase_rotation_frames":117,"asset":"a3-derived_coast_2700-95c06bf390ca.wav","rms":0.2231137486017667,"peak":0.5200440219376466,"loop":true,"frames":12822,"channels":1,"sha256":"221d2bae42c4a2b6cf15d497e5cd2282a5b13d9a23761556f4e6953d09301d14","join":1.0980034325647203e-05}]},"gr":{"name":"GR Yaris Rally1","tracks":[{"name":"antilag_bang_1","kind":"bang","source":"antilag_bang_1(2).wav","source_sha256":"bf5ff12aff065db9d45cd7e883625d2741df9e7130db1a7701f7e083141e4a19","duration":0.34997732426303857,"rate":44100,"asset":"gr-antilag_bang_1-4cb34affcd0a.wav","rms":0.20317591365077872,"peak":0.8714714358028913,"loop":false,"frames":15434,"sha256":"60cb4e7f381aed422609bd68cd9d89c87c122f1ed69c77daa8d7196fabc78e3a","join":0.0},{"name":"antilag_bang_2","kind":"bang","source":"antilag_bang_2(2).wav","source_sha256":"13b694001a0f1a111aab09b003bead9af5468f82e43e0174a38810841d61814a","duration":0.34997732426303857,"rate":44100,"asset":"gr-antilag_bang_2-a30da18ee687.wav","rms":0.2194258711179623,"peak":0.8857497770003193,"loop":false,"frames":15434,"sha256":"02cf915e9809a8f411a23bdac3e781661bb5b26db0880d57932e21437829c8cf","join":0.0},{"name":"antilag_bang_3","kind":"bang","source":"antilag_bang_3(2).wav","source_sha256":"c0cadbcfa0bb0d5a81543ce71fe7e105b8a53861d76457ed3a76991e19501a03","duration":0.34997732426303857,"rate":44100,"asset":"gr-antilag_bang_3-410b9f521fac.wav","rms":0.22921296666289306,"peak":0.8900520979493992,"loop":false,"frames":15434,"sha256":"7a31e4f332bc79acbf38e7d494868f7000a568c741d4b69a5e29fe69528df374","join":0.0},{"name":"antilag_bang_4","kind":"bang","source":"antilag_bang_4(2).wav","source_sha256":"0aac2eeb249752e91105b048882db82578abc5305246c9887e704b904a410fbc","duration":0.34997732426303857,"rate":44100,"asset":"gr-antilag_bang_4-504dff9a4e09.wav","rms":0.23327385713271617,"peak":0.888031005859375,"loop":false,"frames":15434,"sha256":"e1c8230a8a4f091d76fc6a8fecbd4684e99fef1167ae6be4e52fdb2d909bdbef","join":0.0},{"name":"blowoff_flutter","kind":"flutter","source":"blowoff_flutter(2).wav","source_sha256":"30003c1f0058d5b8b1662967f1c038214271bac84185657df7e8c4b62c03b304","duration":0.65,"rate":44100,"asset":"gr-blowoff_flutter-80e98b9e59c9.wav","rms":0.042719620971561977,"peak":0.707916259765625,"loop":false,"frames":28665,"sha256":"bb6b143787ee7f261688a7997f6f462c020ff7c67ad25d14027c8c5733a98a09","join":0.0},{"name":"blowoff_psh","kind":"psh","source":"blowoff_psh(2).wav","source_sha256":"844f048b3ff17c3c65ec0f3a2098baf29ff86cb60f54f118f5a2a27bb7901f9b","duration":0.4,"rate":44100,"asset":"gr-blowoff_psh-f7730799a0c6.wav","rms":0.10610145137089727,"peak":0.707916259765625,"loop":false,"frames":17640,"sha256":"b03a7caa40fb323edd62e911decbc5440b9f0efc594249e980fef0db84ad3b26","join":0.0},{"name":"gearbox_whine_loop","kind":"gearbox","source":"gearbox_whine_loop(1).wav","source_sha256":"99e3e144830dfc7aeadb196215a606549fdc9fdfecd7de878a70d20ecd25c2a5","duration":2.0,"rate":44100,"overlap_frames":882,"phase_rotation_frames":5,"asset":"gr-gearbox_whine_loop-16f40d0243b9.wav","rms":0.2263870606586349,"peak":0.35479736328125006,"loop":true,"frames":87318,"sha256":"a5ffb4400fa4332ddd37ea1ac612eb639da72a709163f97ebad7dd6b90497da9","join":0.00299072265625},{"name":"gr_yaris_rally1_demo","kind":"reference","source":"gr_yaris_rally1_demo.wav","source_sha256":"b2a2e463d4c2e26d302a5891e2eb034de2a3a9a87cc28ce24b8d3f42f6867d8e","duration":13.279931972789116,"rate":44100},{"name":"derived_power_7700","kind":"power","source":"gr_yaris_rally1_demo.wav","source_sha256":"b2a2e463d4c2e26d302a5891e2eb034de2a3a9a87cc28ce24b8d3f42f6867d8e","duration":0.26,"rate":44100,"rpm":7735,"excerpt_s":[4.49,4.75],"guide_rpm":[6800,8240],"measured_rpm":7735.21,"pitch_ridge_median_error_pct":0.931,"pitch_span_ratio":[0.8972268798516628,1.102755193561882],"harmonic_contrast":0.493,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":914,"phase_rotation_frames":1092,"asset":"gr-derived_power_7700-b420f800599b.wav","rms":0.431461961540177,"peak":0.781370768202396,"loop":true,"frames":10552,"sha256":"ed7f7f185a70a45fc0fecc3bc4a30e0580575c47a646d959900ea48b35993770","join":3.632714204837573e-05},{"name":"derived_power_8500","kind":"power","source":"gr_yaris_rally1_demo.wav","source_sha256":"b2a2e463d4c2e26d302a5891e2eb034de2a3a9a87cc28ce24b8d3f42f6867d8e","duration":0.33,"rate":44100,"rpm":8549,"excerpt_s":[6.43,6.76],"guide_rpm":[8200,8910],"measured_rpm":8548.5,"pitch_ridge_median_error_pct":0.611,"pitch_span_ratio":[0.9619579017679166,1.0380368701556417],"harmonic_contrast":0.53,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":834,"phase_rotation_frames":1432,"asset":"gr-derived_power_8500-754eb105de36.wav","rms":0.4310901188896223,"peak":0.8134005039836504,"loop":true,"frames":13719,"sha256":"98516c91ccc8ab5c8e4ae024e549750e015225473ecd29a01c9517bbd91903ba","join":1.534355629057016e-05},{"name":"derived_power_8900","kind":"power","source":"gr_yaris_rally1_demo.wav","source_sha256":"b2a2e463d4c2e26d302a5891e2eb034de2a3a9a87cc28ce24b8d3f42f6867d8e","duration":0.42,"rate":44100,"rpm":8922,"excerpt_s":[9.15,9.57],"guide_rpm":[8550,9150],"measured_rpm":8921.91,"pitch_ridge_median_error_pct":1.534,"pitch_span_ratio":[0.9797857749639325,1.0202120423101166],"harmonic_contrast":0.504,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":1122,"phase_rotation_frames":542,"asset":"gr-derived_power_8900-9ecdedd5baa6.wav","rms":0.42026535809997273,"peak":0.7694139724231648,"loop":true,"frames":17400,"sha256":"ae03f1bad6a0592b4494bc82371eaca24477057949aa83c13897754383cf77e3","join":7.948218612774394e-06},{"name":"launch_demo_excerpt","kind":"limiter","source":"gr_yaris_rally1_demo.wav","source_sha256":"b2a2e463d4c2e26d302a5891e2eb034de2a3a9a87cc28ce24b8d3f42f6867d8e","duration":1.25,"rate":44100,"rpm":6667,"excerpt_s":[3.05,4.3],"overlap_frames":1410,"phase_rotation_frames":700,"asset":"gr-launch_demo_excerpt-24719dca1fd9.wav","rms":0.35383234731553354,"peak":0.83441162109375,"loop":true,"frames":53715,"sha256":"b382b0678a7be4cd00b0c621270852f933baa5467eefd5c524c60a45690d838b","join":0.0},{"name":"hybrid_whine_loop","kind":"hybrid","source":"hybrid_whine_loop.wav","source_sha256":"d2dae01f5927a9301f656ce7a29a1721bd00a37e55e0f598b0ea21f366b23b66","duration":2.0,"rate":44100,"overlap_frames":1390,"phase_rotation_frames":423,"asset":"gr-hybrid_whine_loop-c0bb766dea82.wav","rms":0.18234879556847766,"peak":0.35479736328125,"loop":true,"frames":86810,"sha256":"1ecef05be11a8cc657ba0dcb1c22df3c107e4204f8f34b15605475d6c6d90e3a","join":6.103515625e-05},{"name":"idle_loop","kind":"idle","source":"idle_loop(2).wav","source_sha256":"f98da857be17a1bd6caa82f11f218808cac450b9b35e663349e7381b35549152","duration":3.978956916099773,"rate":44100,"rpm":1250,"overlap_frames":1382,"phase_rotation_frames":618,"asset":"gr-idle_loop-fd9f83581443.wav","rms":0.1738634537733871,"peak":0.50115966796875,"loop":true,"frames":174090,"sha256":"a519050a70ec98d98a968bbd3e546419294f495af8e614884aa9d4e2cf414429","join":0.0},{"name":"derived_coast_4400","kind":"coast","source":"gr_yaris_rally1_demo.wav","source_sha256":"b2a2e463d4c2e26d302a5891e2eb034de2a3a9a87cc28ce24b8d3f42f6867d8e","duration":0.3100000000000005,"rate":44100,"rpm":4359,"excerpt_s":[12.41,12.72],"guide_rpm":[4900,4110],"measured_rpm":4358.78,"pitch_ridge_median_error_pct":0.332,"pitch_span_ratio":[0.9105263259791835,1.0894867654940827],"harmonic_contrast":0.543,"source_rms_window_ratio":1.417,"source_rpm_fall":[4748.84,3968.73],"edit":"varispeed glide compensation and circular overlap from original decelerating demo","overlap_frames":1154,"phase_rotation_frames":1295,"asset":"gr-derived_coast_4400-514737be4a15.wav","rms":0.13962892304213326,"peak":0.45159758293940855,"loop":true,"frames":12517,"channels":1,"sha256":"032d8d61eaeb48150aafdfbca94f6112c5945160a14ed9d0eca65b2dc842b2b6","join":3.289877491932658e-05},{"name":"derived_coast_3600","kind":"coast","source":"gr_yaris_rally1_demo.wav","source_sha256":"b2a2e463d4c2e26d302a5891e2eb034de2a3a9a87cc28ce24b8d3f42f6867d8e","duration":0.29999999999999893,"rate":44100,"rpm":3603,"excerpt_s":[12.71,13.01],"guide_rpm":[4020,3350],"measured_rpm":3602.78,"pitch_ridge_median_error_pct":0.952,"pitch_span_ratio":[0.8999571212601943,1.1000580046664359],"harmonic_contrast":0.456,"source_rms_window_ratio":1.296,"source_rpm_fall":[3963.27,3242.29],"edit":"varispeed glide compensation and circular overlap from original decelerating demo","overlap_frames":1034,"phase_rotation_frames":1362,"asset":"gr-derived_coast_3600-cbe24fcfd7da.wav","rms":0.10599770613026638,"peak":0.38289105987427874,"loop":true,"frames":12196,"channels":1,"sha256":"6200d50462ba3d3d63831ee277c371f957b6610df546978352a0bc41fb8b4304","join":2.9942155969180095e-06}]},"i20":{"name":"Hyundai i20 WRC","tracks":[{"name":"antilag_bang_1","kind":"bang","source":"antilag_bang_1(3).wav","source_sha256":"5a1a002bbe8b5ee0f941df5f750a92468bebb4b329e7573a808f055f555ff375","duration":0.34997732426303857,"rate":44100,"asset":"i20-antilag_bang_1-f1497e614524.wav","rms":0.22801748973564134,"peak":0.888092041015625,"loop":false,"frames":15434,"sha256":"e00089b6b70ae74a80a79c3425e3b6dd4071761b07a16034334053f7bf25a5a4","join":0.0},{"name":"antilag_bang_2","kind":"bang","source":"antilag_bang_2(3).wav","source_sha256":"c3e9b9fa26b46f3edf4451e896fb9251448dd34b83e96f4e36aee6985a411bd8","duration":0.34997732426303857,"rate":44100,"asset":"i20-antilag_bang_2-03caf6086f57.wav","rms":0.24043079534394712,"peak":0.8875732421875,"loop":false,"frames":15434,"sha256":"2dbf57ccbd5c02e63635b7a6e92ebf22309a3eeff26e4e10529df5df2e0adf75","join":0.0},{"name":"antilag_bang_3","kind":"bang","source":"antilag_bang_3(3).wav","source_sha256":"1050ee35bb6f7d235003d598808936e0e4a79d9690046b9cefaadf419eaf30ca","duration":0.34997732426303857,"rate":44100,"asset":"i20-antilag_bang_3-57cce4491e14.wav","rms":0.2502372326955965,"peak":0.8906923840650715,"loop":false,"frames":15434,"sha256":"e4aed85ce3a376c23c56455c4132c7c055e61a6f827e244e67662208918ce73f","join":0.0},{"name":"antilag_bang_4","kind":"bang","source":"antilag_bang_4(3).wav","source_sha256":"29427220e9ac49aac2d758bc014bfdefd378553fbf16b3cad18177ab708d78df","duration":0.34997732426303857,"rate":44100,"asset":"i20-antilag_bang_4-12c654958112.wav","rms":0.2227416237996208,"peak":0.891204833984375,"loop":false,"frames":15434,"sha256":"9de17f00bfccedd30320efc2b30f2d802a8b04b205cbfcbc2567e2d4a5c3bbd7","join":0.0},{"name":"blowoff_flutter","kind":"flutter","source":"blowoff_flutter(3).wav","source_sha256":"aadea1606ce98372ef617505f4bc6bea36587a3f9c7d1e64a944d514a93a64d2","duration":0.65,"rate":44100,"asset":"i20-blowoff_flutter-9963f6007657.wav","rms":0.03404996988335196,"peak":0.707916259765625,"loop":false,"frames":28665,"sha256":"786a5dd046b9cfae6e0ad8a162385818b19127e385da4d92a3dec0cd542fb9ab","join":0.0},{"name":"blowoff_psh","kind":"psh","source":"blowoff_psh(3).wav","source_sha256":"6bafc483a5a4bb51c0fcc277ef40e560dfe77f025338448bdecd56f69b33a26e","duration":0.4,"rate":44100,"asset":"i20-blowoff_psh-0136e6d3bfcb.wav","rms":0.09337504524008618,"peak":0.707916259765625,"loop":false,"frames":17640,"sha256":"6c4cd35229e51b99403b22073ef890d76e51cd1b8fcfc4143c53b767a5af6110","join":0.0},{"name":"gearbox_whine_loop","kind":"gearbox","source":"gearbox_whine_loop(2).wav","source_sha256":"99e3e144830dfc7aeadb196215a606549fdc9fdfecd7de878a70d20ecd25c2a5","duration":2.0,"rate":44100,"overlap_frames":882,"phase_rotation_frames":5,"asset":"i20-gearbox_whine_loop-16f40d0243b9.wav","rms":0.2263870606586349,"peak":0.35479736328125006,"loop":true,"frames":87318,"sha256":"a5ffb4400fa4332ddd37ea1ac612eb639da72a709163f97ebad7dd6b90497da9","join":0.00299072265625},{"name":"i20_wrc_demo","kind":"reference","source":"i20_wrc_demo.wav","source_sha256":"a7348db0ee2873b13ec8cbaf4e17b29079d9c0532a064befc65e126f6d1c8e85","duration":13.279931972789116,"rate":44100},{"name":"derived_power_5800","kind":"power","source":"i20_wrc_demo.wav","source_sha256":"a7348db0ee2873b13ec8cbaf4e17b29079d9c0532a064befc65e126f6d1c8e85","duration":0.3,"rate":44100,"rpm":5772,"excerpt_s":[4.47,4.77],"guide_rpm":[5470,6660],"measured_rpm":5772.0,"pitch_ridge_median_error_pct":1.43,"pitch_span_ratio":[0.9028116179512934,1.0971736899274598],"harmonic_contrast":0.516,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":1042,"phase_rotation_frames":1153,"asset":"i20-derived_power_5800-80b679dd9b12.wav","rms":0.42801406272816583,"peak":0.7751591877293572,"loop":true,"frames":12188,"sha256":"b7dae39a53bf15bfe8ecb60f792c217c49c96ca324b5152658f0f09a38576611","join":1.359060874950302e-08},{"name":"derived_power_6800","kind":"power","source":"i20_wrc_demo.wav","source_sha256":"a7348db0ee2873b13ec8cbaf4e17b29079d9c0532a064befc65e126f6d1c8e85","duration":0.39,"rate":44100,"rpm":6786,"excerpt_s":[5.56,5.95],"guide_rpm":[6510,7280],"measured_rpm":6785.62,"pitch_ridge_median_error_pct":0.736,"pitch_span_ratio":[0.938299011548345,1.0616938135009657],"harmonic_contrast":0.547,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":1366,"phase_rotation_frames":1146,"asset":"i20-derived_power_6800-495a66792e5a.wav","rms":0.40898546535005614,"peak":0.7505895483900275,"loop":true,"frames":15833,"sha256":"a67c7f5faa1273d2ff97ec32a5a0773151061e0c3a63f775f3568f33303ac5c3","join":3.141343433865629e-05},{"name":"derived_power_7100","kind":"power","source":"i20_wrc_demo.wav","source_sha256":"a7348db0ee2873b13ec8cbaf4e17b29079d9c0532a064befc65e126f6d1c8e85","duration":0.45,"rate":44100,"rpm":7081,"excerpt_s":[8.01,8.46],"guide_rpm":[6930,7550],"measured_rpm":7080.72,"pitch_ridge_median_error_pct":1.545,"pitch_span_ratio":[0.9626091580277291,1.037387073683838],"harmonic_contrast":0.456,"edit":"varispeed glide compensation and circular overlap from original demo","overlap_frames":1010,"phase_rotation_frames":642,"asset":"i20-derived_power_7100-c16650d30c07.wav","rms":0.41046999375698595,"peak":0.7732232063189066,"loop":true,"frames":18835,"sha256":"7002a8c18c4ff65973f31961826ba41afeae9e5061b3446d03a1d6f1ef957596","join":5.929781678948309e-05},{"name":"idle_loop","kind":"idle","source":"idle_loop(3).wav","source_sha256":"de2171f49ec809f78f028644d776894fb1e9e96fcf8f5d9164b85a83f4ea7563","duration":3.978956916099773,"rate":44100,"rpm":1250,"overlap_frames":1382,"phase_rotation_frames":318,"asset":"i20-idle_loop-5a1aa34efb05.wav","rms":0.18972738257229216,"peak":0.50115966796875,"loop":true,"frames":174090,"sha256":"8f7467bc92b0f84cce97b437f42596ec78e87cd494f61bad551a0706bd706d5a","join":0.0},{"name":"launch_limiter_loop","kind":"limiter","source":"launch_limiter_loop(2).wav","source_sha256":"aeab9515b0d8aa20c0b02318494ad17b50f66df0c871bd89b4fb257657d75bb2","duration":2.0,"rate":44100,"rpm":5000,"overlap_frames":870,"phase_rotation_frames":1100,"asset":"i20-launch_limiter_loop-58fa09d84d29.wav","rms":0.23519442516940073,"peak":0.891204833984375,"loop":true,"frames":87330,"sha256":"7fa911e5e20a7ed43dc7e38839e879d6ad9ae10e35b42bb9510752d781dcdc5c","join":3.0517578125e-05},{"name":"derived_coast_3900","kind":"coast","source":"i20_wrc_demo.wav","source_sha256":"a7348db0ee2873b13ec8cbaf4e17b29079d9c0532a064befc65e126f6d1c8e85","duration":0.3000000000000007,"rate":44100,"rpm":3930,"excerpt_s":[12.11,12.41],"guide_rpm":[4430,3620],"measured_rpm":3929.63,"pitch_ridge_median_error_pct":1.058,"pitch_span_ratio":[0.9022287484418482,1.0977860340273926],"harmonic_contrast":0.544,"source_rms_window_ratio":1.57,"source_rpm_fall":[4313.89,3545.36],"edit":"varispeed glide compensation and circular overlap from original decelerating demo","overlap_frames":978,"phase_rotation_frames":1151,"asset":"i20-derived_coast_3900-bb887d4536c2.wav","rms":0.22228981715557578,"peak":0.5686790078184832,"loop":true,"frames":12252,"channels":1,"sha256":"b1ebb7e5e8b3a0a1c8b6f0b16d0aa639eaeddd95cfdd30dcc3005bcb5772b3a8","join":7.1309205900704775e-06},{"name":"derived_coast_3300","kind":"coast","source":"i20_wrc_demo.wav","source_sha256":"a7348db0ee2873b13ec8cbaf4e17b29079d9c0532a064befc65e126f6d1c8e85","duration":0.3000000000000007,"rate":44100,"rpm":3267,"excerpt_s":[12.42,12.72],"guide_rpm":[3680,3100],"measured_rpm":3267.1,"pitch_ridge_median_error_pct":1.55,"pitch_span_ratio":[0.9042452353146352,1.0957692422730112],"harmonic_contrast":0.414,"source_rms_window_ratio":1.353,"source_rpm_fall":[3579.99,2954.21],"edit":"varispeed glide compensation and circular overlap from original decelerating demo","overlap_frames":1106,"phase_rotation_frames":372,"asset":"i20-derived_coast_3300-f91040b6251f.wav","rms":0.21311261921876842,"peak":0.5081877396024786,"loop":true,"frames":12124,"channels":1,"sha256":"d773ff28a7316931f9cd49e92d47893f05eed23d1f9c63146189976832a90780","join":1.9783924466720837e-06}]}};
class RallyRecordedEngine {
 constructor(ctx,out,id,onReady){
  this.ctx=ctx;this.id=id;this.definition=rallyRecordedProfiles[id];this.tracks=new Map();
  this.events=[];this.voices=new Set();this.bangIndex=0;this.flutterIndex=0;this.boost=0;
  this.prevGear=null;this.prevPedal=0;this.downshift=false;this.lastEvent=-10;this.lastTick=null;this.armed=false;
  this.bus=ctx.createGain();this.bus.gain.value=1;
  if(ctx.createDynamicsCompressor){const comp=ctx.createDynamicsCompressor();comp.threshold.value=-8;comp.knee.value=9;
   comp.ratio.value=3;comp.attack.value=.005;comp.release.value=.085;this.bus.connect(comp);comp.connect(out);}
  else this.bus.connect(out);
  const records=(this.definition?.tracks||[]).filter(t=>t.asset);
  this.loading=Promise.allSettled(records.map(async t=>{
    const response=await fetch('assets/recorded-engine/'+t.asset);
    if(!response.ok)throw Error('Could not load '+t.name);
    const b=await ctx.decodeAudioData(await response.arrayBuffer());if(ctx.state==='closed')return;
    const entry={...t,buffer:b};
    if(t.loop){
     const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;g.gain.value=0;
     if(t.kind==='power'&&ctx.createBiquadFilter){
      const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=9500;f.Q.value=.65;
      s.connect(f);f.connect(g);entry.filter=f.frequency;entry.lastCutoff=9500;
     }else s.connect(g);g.connect(this.bus);
     s.start();entry.source=s;entry.gain=g.gain;entry.lastGain=0;entry.lastRate=1;
    }
    this.tracks.set(t.name,entry);
   })).then(result=>{
    this.failed=result.filter(r=>r.status==='rejected').length;
    if(ctx.state!=='closed'){this.ready=true;onReady();}return this;
   });
 }
 get(kind){return Array.from(this.tracks.values()).filter(t=>t.kind===kind);}
 clamp(v,a=0,b=1){return Math.min(b,Math.max(a,v));}
 smooth(x){x=this.clamp(x);return x*x*(3-2*x);}
 bind(t,gain,rate,now,cutoff=9500){
  if(!t?.source)return;
  if(Math.abs(gain-t.lastGain)>.001){t.lastGain=gain;t.gain.setTargetAtTime(gain,now,.028);}
  if(Math.abs(rate-t.lastRate)>.001){t.lastRate=rate;// Track short sprint sweeps on the audio thread, rather than losing
   // the last 200+ RPM to a second sluggish gauge filter. Keep a smooth
   // rate ramp and prepare even bands that are currently inaudible.
   t.source.playbackRate.setTargetAtTime(rate,now,t.kind==='power'||t.kind==='coast'?.008:.025);}
  if(t.filter&&Math.abs(cutoff-t.lastCutoff)>4){t.lastCutoff=cutoff;t.filter.setTargetAtTime(cutoff,now,.050);}
 }
 one(t,volume,now){
  if(!t||this.ctx.state==='closed')return;
  // The uploaded flutter clips have low RMS despite identical peaks to
  // the pshh clips. Apply a modest measured gain trim, retaining source
  // dynamics/headroom instead of replacing or layering a fabricated event.
  const ref=t.kind==='flutter'?.055:t.kind==='psh'?.090:t.kind==='bang'?.235:t.rms;
  volume=Math.min(volume*this.clamp(ref/Math.max(.016,t.rms),.78,1.30),.82/Math.max(.05,t.peak));
  const c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=t.buffer;s.connect(g);g.connect(this.bus);
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(volume,now+.003);
  const end=now+t.buffer.duration;
  g.gain.setValueAtTime(volume,Math.max(now+.004,end-.006));g.gain.linearRampToValueAtTime(0,end);
  const voice={s,g};this.voices.add(voice);s.onended=()=>{s.disconnect();g.disconnect();this.voices.delete(voice)};
  s.start(now);
  this.events.push({kind:t.kind,name:t.name,at:now,volume});
  if(this.events.length>32)this.events.shift();
 }
 // Give the nearest measured band bounded pitch correction. With a missing
 // neighbor, expose the uncovered interval to V30's existing sound rather
 // than extending a single idle file into an invented high-load engine.
 bands(list,rpm){
  list=list.filter(t=>t.rpm).sort((a,b)=>a.rpm-b.rpm);if(!list.length)return [];
  let lo=null,hi=null;for(const t of list){if(t.rpm<=rpm)lo=t;if(!hi&&t.rpm>=rpm)hi=t;}
  const edge=t=>{const ratio=rpm/t.rpm,derived=t.kind==='power'&&t.edit;
    const coast=t.kind==='coast'&&t.edit;
    const low=derived?.15:coast?.55:.62,rise=derived?.13:coast?.19:.22;
    return {t,w:Math.min(this.smooth((ratio-low)/rise),this.smooth((1.65-ratio)/.27))};};
  if(!lo||!hi||lo===hi)return [edge(lo||hi)];
  const mix=this.clamp(Math.log(rpm/lo.rpm)/Math.log(hi.rpm/lo.rpm));
  return [{t:lo,w:edge(lo).w*(1-mix)},{t:hi,w:edge(hi).w*mix}];
 }
 // During a loaded, engaged, grounded gear the crank is coupled to the
 // wheels: use the same physical gear equation as the shift logic. The
 // visible rev gauge already has a 50 ms smoothing time; re-filtering it
 // obscured the rush up to a real 8,500 RPM automatic shift. Do not invent
 // an overshoot, and retain the actual free rev / launch / shift signal.
 sampleRPM(d,gear,pedal,speed){
  const gauge=this.clamp(d.rpm||1250,850,9000);
  if(gear<1||gear>6||!Number.isInteger(gear)||d.airborne||(d.launch||0)>.01||(d.shift||0)>.04||speed<2||pedal<=.25)return gauge;
  const shaft=Number.isFinite(d.sampleRPM)?d.sampleRPM:typeof rallyRawRPM==='function'?rallyRawRPM(speed,gear):gauge;
  if(!Number.isFinite(shaft))return gauge;
  const load=this.smooth((pedal-.25)/.40),target=this.clamp(shaft,850,8900);
  return gauge+Math.max(0,target-gauge)*load;
 }
 update(d){
  const empty={engine:0,whine:0,release:0,limiter:0,turbo:0};
  if(!this.ready)return empty;
  const now=this.ctx.currentTime,dt=this.lastTick===null?0:Math.min(.15,Math.max(0,now-this.lastTick));this.lastTick=now;
  const gear=d.gear||1,pedal=this.clamp(d.gas||0),speed=Math.abs(d.vel||0),
        gaugeRPM=this.clamp(d.rpm||1250,850,9000),rpm=this.sampleRPM(d,gear,pedal,speed),
        changing=this.prevGear!==null&&this.prevGear!==gear,shift=(d.shift||0)>.04,effective=shift?.06:pedal;
  this.lastSampleRPM=rpm;this.lastGaugeRPM=gaugeRPM;
  if(changing)this.downshift=gear>0&&this.prevGear>gear&&shift;
  if(!shift)this.downshift=false;
  // The physical downshift already blips the crank. Let the authentic
  // power-bank timbre briefly follow that real rev-match interval, even
  // with the driver's accelerator released. No fake pitch overshoot,
  // no periodic blips, and no change to pedal/boost event logic.
  const match=this.downshift?this.smooth((.164-d.shift)/.044)*this.smooth((d.shift-.040)/.031):0;
  this.lastRevMatch=match;
  const plan=new Map();
  const put=(t,w,amp,rate,cutoff=9500)=>{if(!t||w<.0001)return;const old=plan.get(t);plan.set(t,{w:w+(old?.w||0),amp,rate,cutoff});};
  if(!d.active){
   for(const t of this.tracks.values())this.bind(t,0,t.lastRate||1,now);
   for(const voice of this.voices){try{const g=voice.g.gain;if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);else g.cancelScheduledValues(now);g.setTargetAtTime(0,now,.008);voice.s.stop(now+.060);}catch{}}
   this.armed=false;this.prevGear=null;this.prevPedal=0;this.downshift=false;this.boost=0;return empty;
  }
  const idle=this.get('idle')[0],limiter=this.get('limiter')[0];
  // The launch clip is a limiter, not a backing track for the entire rev
  // rise. Play the actual power bands until physical redline, then crossfade.
  const limMix=limiter&&d.limiting?1:0;
  const load=this.smooth((effective-.08)/.46),powerLoad=Math.max(load,.83*match);
  // A labeled idle clip is appropriate near idle, not under a racing load.
  const idleMix=idle?this.smooth((2300-rpm)/740)*(1-this.smooth((speed-3)/7)*load*.64):0;
  put(idle,idleMix*(1-limMix),.17+.05*load,this.clamp(rpm/(idle?.rpm||1250),.72,1.44));
  const power=this.bands(this.get('power'),rpm),coast=this.bands(this.get('coast'),rpm);
  const driveMix=(1-idleMix)*(1-limMix);
  const realCoast=this.clamp(coast.reduce((sum,p)=>sum+p.w,0))*(1-powerLoad);
  // When no isolated off-load recording exists, use the same genuine
  // accelerating source at a softer level and filter its upper harmonics.
  const throttleGain=shift?.48+.42*match:1;
  // The previous sprint sound became more forceful approaching the
  // shift. Restore a modest upper-range load crescendo using gain on the
  // actual supplied PCM, not a new oscillator or louder generic whine.
  const revCrescendo=1+.20*powerLoad*this.smooth((rpm-6100)/2300);
  for(const p of power)put(p.t,p.w*driveMix*(1-realCoast),(.14+.135*powerLoad)*throttleGain*revCrescendo,
   this.clamp(rpm/p.t.rpm,p.t.edit?.23:.65,1.55),980+11200*powerLoad);
  // Genuine falling-pitch source material now covers the lift/partial-load
  // range for all four. Keep the selected profile's spectrum intact.
  for(const p of coast)put(p.t,p.w*driveMix*(1-powerLoad),.155*throttleGain,this.clamp(rpm/p.t.rpm,p.t.edit?.55:.70,1.55));
  put(limiter,limMix,.255,this.clamp(rpm/(limiter?.rpm||8500),.72,2.05));
  let coverage=0;
  for(const p of plan.values())coverage+=p.w;
  const whine=this.get('gearbox')[0],meshMix=whine?this.smooth((speed-.45)/3):0;
  // The gearbox recording follows shaft speed; a real shift unloads it in
  // the same time window as the actual drivetrain, with a short gain ramp.
  // The supplied 1.4 kHz whine is byte-identical for A3, Yaris and i20.
  // Subordinate that shared tone to the genuine combustion recording,
  // especially on-throttle, rather than inventing a distinct transmission.
  put(whine,meshMix,.024+Math.min(1,speed/32)*(.028+.018*load)*(shift?.30:1),
   this.clamp((rpm/5200)*(.86+.035*Math.max(1,gear)),.46,1.82));
  const hybrid=this.get('hybrid')[0],elec=hybrid?this.smooth((speed-1)/3)*this.smooth((pedal-.1)/.56):0;
  put(hybrid,elec,.022+Math.min(1,speed/35)*.043,this.clamp(.68+speed/38,.58,1.7));
  for(const t of this.tracks.values()){
   if(!t.source)continue;const p=plan.get(t);
   const w=p?(t.kind==='gearbox'||t.kind==='hybrid'?p.w:Math.sqrt(p.w)):0;
   const gain=p?Math.min(1.55,p.amp/Math.max(.025,t.rms),.84/Math.max(.05,t.peak||.84))*w:0;
   // Silent-but-running native sources keep their pitch lock so the next
   // band is in tune before its crossfade starts.
   const prepared=t.kind==='power'?this.clamp(rpm/t.rpm,t.edit?.23:.65,1.55):
                  t.kind==='coast'?this.clamp(rpm/t.rpm,t.edit?.55:.70,1.55):t.lastRate||1;
   this.bind(t,gain,p?.rate||prepared,now,p?.cutoff||9500);
  }
  const boostGoal=pedal*this.smooth((rpm-2400)/2200)*this.smooth(speed/4);
  this.boost+=(boostGoal-this.boost)*(1-Math.exp(-Math.max(.003,dt)*(boostGoal>this.boost?8.2:6.6)));
  const pops=this.get('bang'),flutter=this.get('flutter')[0],psh=this.get('psh')[0],recordRelease=!!(flutter||psh||pops.length);
  if(pedal>.65&&this.boost>.34&&rpm>3500&&speed>4&&!shift)this.armed=true;
  if(this.armed&&(effective<.40||changing)&&this.prevPedal>.45&&now-this.lastEvent>.22){
   this.armed=false;this.lastEvent=now;
   const event=changing?(psh||flutter):(this.flutterIndex++%2===0?(flutter||psh):(psh||flutter)),strength=.44+this.boost*.42;
   this.one(event,strength,now);
   if(!changing&&!shift&&rpm>4300&&speed>8&&pops.length){
    this.one(pops[this.bangIndex++%pops.length],strength*.77,now+.048);
    if(this.boost>.60)this.one(pops[this.bangIndex++%pops.length],strength*.36,now+.17);
   }
  }
  this.prevPedal=effective;this.prevGear=gear;
  return {engine:this.clamp(coverage),whine:whine?meshMix:this.clamp(coverage)*this.smooth(speed/4)*(1-.3*limMix),release:recordRelease?1:0,limiter:limMix,turbo:this.clamp(coverage)*.92};
 }
}
/* END_RECORDED_DRIVETRAIN */
var Rn=class{
 constructor(){this.live=false;this.count=null;this.serial=0;this.landingCount=null;this.landingSerial=0;this.landingImpact=0;this.muted=false;this.paused=false;this.volume=undefined;this.sleep=0;this.timer=0;this.data=null;this.wasInterrupted=false;this.pageMuted=false;
  if(typeof addEventListener==='function'){
   addEventListener('pagehide',()=>{this.pageMuted=true;this.send();this.level();});
   addEventListener('pageshow',()=>{this.pageMuted=false;this.send();this.level();});
  }
 }
 limiterLevel(){
  const on=this.active()&&this.atLimit&&!(this.recordedMix?.limiter>.5);
  if(!this.limitGain||on===this.limitOn)return;
  this.limitOn=on;
  this.limitGain.gain.setTargetAtTime(on?1.28:0,this.ctx.currentTime,on?.012:.009);
 }
 active(){return !!this.data&&!this.paused&&!this.muted&&!this.pageMuted&&!document.hidden;}
 send(){
  if(!this.node||!this.data)return;
  const d={...this.data,active:this.active(),limiting:this.atLimit};d.sampleMix=this.recorded?.update(d);this.recordedMix=d.sampleMix;this.limiterLevel();
  if(this.node.port)this.node.port.postMessage(d);else this.node.write(d);
 }
 level(force=false){
  this.limiterLevel();
  if(!this.gain)return;
  const v=this.active()?.54:0;if(!force&&v===this.volume)return;
  this.volume=v;const c=this.ctx,p=this.gain.gain,now=c.currentTime;
  p.setTargetAtTime(v,now,v?.030:.018);clearTimeout(this.sleep);
  if(!v&&this.live)this.sleep=setTimeout(()=>{if(this.ctx===c&&!this.active()&&c.state==='running')c.suspend().catch(()=>{});},210);
 }
 fallback(c){
  if(this.ctx!==c)return;
  if(this.node?.port){this.node.onprocessorerror=null;this.node.disconnect();this.node=null;}
  this.node=new RallyNativeAudio(c);this.node.connect(this.gain);this.live=true;this.send();this.level(true);
 }
 wake(){
  if(this.muted||document.hidden)return;
  if(!this.ctx||this.ctx.state==='closed'){
   try{
    // Playback only. Let Android choose the device output and sample rate;
    // never open a microphone, request communication mode, or switch a sink.
    try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch{}
    const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;
    let balanced=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
    const c=this.ctx=new AC({latencyHint:balanced?'balanced':'interactive'});
    this.gain=c.createGain();this.gain.gain.value=0;this.gain.connect(c.destination);this.live=false;this.volume=undefined;
    this.limitGain=null;this.limitOn=false;this.recorded=null;this.recordedMix=null;
    const id=typeof RallyStage!=='undefined'?RallyStage.sedan?.id:null;
    if(rallyRecordedProfiles[id]&&typeof fetch==='function'&&c.decodeAudioData)
     this.recorded=new RallyRecordedEngine(c,this.gain,id,()=>{if(c===this.ctx){this.send();this.level(true);}});
    if(typeof fetch==="function"&&c.decodeAudioData)fetch("assets/limiter-v27.wav")
     .then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(buffer=>{
      if(c!==this.ctx||c.state==="closed")return;
      const loop=c.createBufferSource(),gain=this.limitGain=c.createGain();
      gain.gain.value=0;loop.buffer=buffer;loop.loop=true;
      loop.connect(gain);gain.connect(this.gain);loop.start();this.limiterLevel();
     }).catch(()=>console.warn("Limiter sample unavailable"));
    c.onstatechange=()=>{if(this.ctx!==c)return;
     if(c.state==='interrupted'||c.state==='suspended'){this.wasInterrupted=true;return;}
     if(c.state==='running'&&this.wasInterrupted){this.wasInterrupted=false;
      const p=this.gain.gain,t=c.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(0,t);this.level(true);this.send();}
    };
    // Resume INSIDE the gesture, before addModule or any other await.
    if(c.state!=='running')c.resume().catch(()=>{});
    const useNative=()=>{try{this.fallback(c);}catch(e){console.warn('Rally audio unavailable:',e);}};
    if(c.audioWorklet&&globalThis.AudioWorkletNode){
     // Same-origin static path works on hosts that disallow blob: worklets.
     c.audioWorklet.addModule('assets/rally-audio-4ff254a4801ba00c.js').then(()=>{
      if(this.ctx!==c||c.state==='closed')return;
      const n=new AudioWorkletNode(c,'fir-pass-drive',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});
      n.connect(this.gain);this.node=n;this.live=true;
      n.onprocessorerror=()=>{if(this.node===n){const p=this.gain.gain,t=c.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(0,t);useNative();}};
      this.send();this.level(true);
     }).catch(useNative);
    }else useNative();
   }catch(e){console.warn('Rally audio unavailable:',e);}
  }else if(this.ctx.state!=='running'){this.ctx.resume().catch(()=>{});}
 }
 toggle(wake=true){
  this.muted=!this.muted;
  this.send();this.level();if(!this.muted&&wake)this.wake();
 }
 update(e,paused){
  this.atLimit=!!e.limiting;this.paused=!!paused;
  const hits=Number.isFinite(e.hits)?e.hits:0;if(this.count!==null&&hits>this.count)this.serial+=hits-this.count;this.count=hits;
  const land=Number.isFinite(e.landingCount)?e.landingCount:0;if(this.landingCount!==null&&land>this.landingCount){this.landingSerial+=land-this.landingCount;this.landingImpact=e.lastLanding||0}this.landingCount=land;
  this.data={vel:Number.isFinite(e.vel)?Math.abs(e.vel):0,gear:Number.isFinite(e.gear)?e.gear:1,gas:Number.isFinite(e.gas)?e.gas:0,rpm:Number.isFinite(e.rev)?e.rev:1250,shift:Number.isFinite(e.shift)?e.shift:0,hitSerial:this.serial,landingSerial:this.landingSerial,landingImpact:this.landingImpact,airborne:!!e.airborne,launch:Number.isFinite(e.burnSpeed)?e.burnSpeed:0};
  const tyres=e.c?.stage&&rallyStageTyres(e.c.stage,e.d);if(tyres)this.data.tyres=tyres;
  if(this.live)this.send();this.level();
 }
};
// Menu music is a separate playback-only media element, never mixed into live driving.
class RallyMenuMusic{
 constructor(media,notify){
  this.media=media;this.notify=notify;this.wanted=false;this.pending=null;this.blocked=false;this.autoplayBlocked=false;this.hasPlayed=false;this.away=false;this.lastGesture=-Infinity;
  media.loop=true;media.muted=false;media.defaultMuted=false;media.volume=.36;
  media.addEventListener("playing",()=>{if(!this.wanted){media.pause();return}this.hasPlayed=true;this.blocked=false;this.autoplayBlocked=false;this.notify()});
  media.addEventListener("pause",()=>{if(this.wanted&&media.paused&&!this.pending){this.blocked=true;this.notify()}});
  media.addEventListener("error",()=>{this.blocked=this.wanted;this.autoplayBlocked=false;this.notify()});
 }
 sync(on,gesture=false){
  const want=!!on&&!this.away,changed=want!==this.wanted;this.wanted=want;
  if(!want){this.pending=null;this.blocked=false;this.autoplayBlocked=false;if(changed||!this.media.paused)this.media.pause();this.notify();return}
  // A play() that is still pending from autoplay must not swallow a genuine tap.
  // The capture handler runs before the game consumes the event or requests fullscreen.
  if(!changed&&!gesture)return;
  if(!this.media.paused&&!this.pending&&this.hasPlayed)return;
  const now=performance.now();
  if(this.pending&&(!gesture||now-this.lastGesture<180))return;
  if(gesture)this.lastGesture=now;
  try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch{}
  this.media.muted=false;
  let attempt;
  try{attempt=this.media.play()}catch(error){this.pending=null;this.blocked=true;this.autoplayBlocked=error?.name==="NotAllowedError";this.notify();return}
  const token={};this.pending=token;this.notify();
  Promise.resolve(attempt).then(()=>{
   if(this.pending!==token){if(!this.wanted)this.media.pause();return}
   this.pending=null;if(!this.wanted)this.media.pause();else if(!this.media.paused){this.hasPlayed=true;this.blocked=false;this.autoplayBlocked=false;this.notify()}
  },error=>{if(this.pending!==token)return;this.pending=null;if(this.wanted){this.blocked=true;this.autoplayBlocked=error?.name==="NotAllowedError";this.notify()}});
 }
}
let menuMusic=null,menuEntryUnlocked=false;
let directStageStart=typeof location!=="undefined"&&(RallyWorld.enabled()||new URLSearchParams(location.search).get("start")==="1");
function menuGatePending(){return !!(menuMusic?.wanted&&!menuMusic.hasPlayed&&!menuEntryUnlocked&&(menuMusic.autoplayBlocked||menuMusic.pending))}
function menuMusicStatus(){
 const button=V("menu-music-enable"),drive=V("drive"),gate=menuGatePending();
 if(button){button.hidden=!menuMusic?.wanted||!(gate||menuMusic.blocked);button.textContent=gate?"Enter rally":"Enable music";button.setAttribute("data-entry",String(gate));}
 if(drive)drive.hidden=false;
}
function syncMenuMusic(gesture=false){if(menuMusic)menuMusic.sync((!directStageStart&&(!T||T.demo&&!T.done))&&!document.hidden,gesture)}
function unlockMenuMusic(){menuEntryUnlocked=true;syncMenuMusic(true);menuMusicStatus();rallyFullscreen()}
function installMenuMusic(){
 menuMusic=new RallyMenuMusic(V("menu-track"),menuMusicStatus);
 const onGesture=e=>{if(e.isTrusted===false||document.hidden)return;syncMenuMusic(true)};
 // Touch activation is granted on pointerup/touchend, not necessarily pointerdown.
 // These listeners are installed before the large stage assets begin loading.
 for(const type of ["pointerup","touchend","keydown","click"])document.addEventListener(type,onGesture,{capture:true,passive:true});
 addEventListener("pagehide",()=>{menuMusic.away=true;syncMenuMusic()});
 addEventListener("pageshow",()=>{menuMusic.away=false;syncMenuMusic()});
 document.addEventListener("visibilitychange",()=>{syncMenuMusic()});
 syncMenuMusic();
}
var Cn=[],Ui=r=>document.querySelector(r),V=r=>Ui("#"+r),Gs={ArrowUp:"KeyW",ArrowDown:"KeyS",ArrowLeft:"KeyA",ArrowRight:"KeyD"},Di=r=>[Math.floor(r/60),Math.floor(r)%60,Math.floor(r*100)%100].map((e,t)=>String(e).padStart(2,"0")+(t===0?":":t===1?".":"")).join(""),ee=new Rn,fe=new Set,Oe=null,Wt=[],Se=!1,ze="chase",Be=!0,In=!0,T,Et,Ws,Tt=0,Xt=!0,ke=!1,Pn=matchMedia("(pointer:coarse)").matches;try{let r=JSON.parse(localStorage.getItem("firPass.controls")||"{}");typeof r.auto=="boolean"&&(Be=r.auto),r.camera==="roof"?ze="roof":r.camera==="chase"?ze="chase":typeof r.fp=="boolean"&&(ze=r.fp)}catch{}var Ys=new URLSearchParams(location.search).get("view");Ys==="driver"&&(ze=!0);Ys==="behind"&&(ze=!1);Ys==="chase"&&(ze="chase");Ys==="roof"&&(ze="roof");if(["bmw","ferrari"].includes(RallyStage.sedan.id)&&ze!=="roof")ze="chase";
/* CAMERA_TUNINGS */
// Each view remembers its own tuning, even when revisiting it in a replay.
// Preserve the existing chase storage key unchanged.
const cameraTunings={chase:RallyStage.normalizeChase(),driver:normalizeInteriorCamera("driver"),behind:normalizeInteriorCamera("behind")};
const cameraModes={chase:"angle",driver:"angle",behind:"angle"};
const cameraStorage={chase:"firPass.chaseCamera",driver:"firPass.driverCamera",behind:"firPass.behindCamera"};
let cameraEditedView=null,cameraStickHeld=false,cameraHoldAt=0,cameraResetDone=true,cameraSaveAt=-Infinity;
const cameraDirty=new Set();
function cameraNormalize(view,input){return view==="chase"?RallyStage.normalizeChase(input):normalizeInteriorCamera(view,input)}
for(const view of Object.keys(cameraTunings)){try{cameraTunings[view]=cameraNormalize(view,JSON.parse(localStorage.getItem(cameraStorage[view])||"{}"))}catch{}}
function currentCameraView(){return rallyReplay?rallyReplay.view:cameraName()}
function cameraSupported(view){return Object.hasOwn(cameraTunings,view)}
function saveCameraTuning(){
 if(!cameraDirty.size)return;
 for(const view of cameraDirty){try{localStorage.setItem(cameraStorage[view],JSON.stringify(cameraTunings[view]))}catch{}}
 cameraDirty.clear();cameraSaveAt=performance.now();
}
function cameraTune(view,value,save=false){
 if(!cameraSupported(view))return;
 const prior=cameraTunings[view],next=cameraNormalize(view,value);
 if(Object.keys(next).some(k=>next[k]!==prior[k])){
  cameraTunings[view]=next;cameraDirty.add(view);Xt=true;
  if(cameraPanelOpen)syncCameraPanel();
  if(save)saveCameraTuning();
 }
}
function resetCameraTune(view=currentCameraView()){
 if(!cameraSupported(view))return;
 cameraTune(view,undefined,true);cameraModes[view]="angle";Xt=true;
}
function pollChaseCamera(o,dt,now=performance.now()){
 const down=!!o&&(o.buttons?.[11]?.value||0)>.52,view=currentCameraView(),scope=padMenuScope();
 if(cameraPanelOpen&&!cameraPanelAllowed())closeCameraPanel();
 const enabled=!!o&&o.mapping==="standard"&&cameraSupported(view)&&(!scope||scope==="replay")&&!document.hidden;
 // Finish the prior gesture on mode/view/menu changes. Releasing R3 from a
 // previous seat must never toggle a new seat or reset a different camera.
 if(!enabled||cameraEditedView!==view){
  cameraEditedView=enabled?view:null;cameraStickHeld=down;cameraHoldAt=now;cameraResetDone=true;saveCameraTuning();
  if(!enabled||down)return;
 }
 if(down&&!cameraStickHeld){cameraHoldAt=now;cameraResetDone=false;}
 if(down&&!cameraResetDone&&now-cameraHoldAt>=780){
  resetCameraTune(view);cameraResetDone=true;
  if(!rallyReplay)st("Camera centered");
 }
 if(!down&&cameraStickHeld&&!cameraResetDone){
  cameraModes[view]=cameraModes[view]==="angle"?"position":"angle";
  if(!rallyReplay)st(cameraModes[view]==="position"?"Camera position • ↑/↓ distance · ←/→ pan":"Camera angle • ↑/↓ elevation · ←/→ look");
 }
 cameraStickHeld=down;
 if(!down){
  const prior=cameraTunings[view],mode=cameraModes[view],x=o.axes?.[2]||0,y=o.axes?.[3]||0;
  const next=view==="chase"?RallyStage.adjustChase(prior,x,y,dt,mode):adjustInteriorCamera(view,prior,x,y,dt,mode);
  cameraTune(view,next);
  if(now-cameraSaveAt>400||next.yaw===prior.yaw&&next.pitch===prior.pitch&&next.distance===prior.distance&&next.offset===prior.offset)saveCameraTuning();
 }
}
/* END_CAMERA_TUNINGS */
/* CAMERA_TUNE_UI */
/* Optional mouse/touch controls. These ranges use exactly the same settings
 * as R3/right stick. They never bind a drive key or capture the road canvas. */
let cameraPanelOpen=false;
const cameraFields=["yaw","pitch","distance","offset"];
function cameraPanelAllowed(){
 const scope=padMenuScope(),view=currentCameraView();
 return cameraSupported(view)&&(!scope||scope==="preview"||scope==="replay");
}
function closeCameraPanel(focus=false){
 if(!cameraPanelOpen)return;
 cameraPanelOpen=false;V("camera-tune-panel").hidden=true;
 V("camera-adjust").setAttribute("aria-expanded","false");V("replay-adjust").setAttribute("aria-expanded","false");
 if(focus)(rallyReplay?V("replay-adjust"):V("camera-adjust"))?.focus();
}
function cameraValueLabel(view,key,v){
 if(key==="yaw"||key==="pitch")return Math.round(v*180/Math.PI)+"°";
 if(key==="offset")return Math.abs(v)<.005?"Center":Math.round(Math.abs(v)*100)+" cm "+(v<0?"left":"right");
 if(view==="chase")return Math.round(v*100)+"%";
 const cm=Math.round(Math.abs(v-1)*(interiorCameraLimits[view]?.dScale||.50)*100);
 return cm===0?"Default":cm+" cm "+(v>1?"back":"forward");
}
function syncCameraPanel(){
 const view=currentCameraView(),ok=cameraPanelAllowed(),replayButton=V("replay-adjust");
 replayButton.hidden=!!rallyReplay&&!cameraSupported(view);
 if(!cameraPanelOpen)return;
 if(!ok){closeCameraPanel();return}
 const values=cameraTunings[view],lo=cameraNormalize(view,{yaw:-1e6,pitch:-1e6,distance:-1e6,offset:-1e6}),hi=cameraNormalize(view,{yaw:1e6,pitch:1e6,distance:1e6,offset:1e6});
 V("camera-tune-title").textContent=view==="chase"?"Chase camera":view==="driver"?"Driver camera":"Behind-driver camera";
 for(const key of cameraFields){
  const el=V("camera-tune-"+key),str=String(values[key]);
  if(el.min!==String(lo[key]))el.min=String(lo[key]);if(el.max!==String(hi[key]))el.max=String(hi[key]);
  if(el.value!==str)el.value=str;
  const label=cameraValueLabel(view,key,values[key]);V("camera-tune-"+key+"-value").textContent=label;el.setAttribute("aria-valuetext",label);
 }
}
function toggleCameraPanel(){
 if(cameraPanelOpen){closeCameraPanel(true);return}
 if(!cameraPanelAllowed())return;
 cameraPanelOpen=true;V("camera-tune-panel").hidden=false;
 const button=rallyReplay?V("replay-adjust"):V("camera-adjust");button.setAttribute("aria-expanded","true");
 syncCameraPanel();V("camera-tune-yaw").focus();
}
function cameraPanelKey(event){
 if(!cameraPanelOpen)return false;
 if(event.code==="Escape"){event.preventDefault();closeCameraPanel(true);return true}
 // Native range/button keyboard handling instead of mapping arrow keys or
 // space to steer, throttle, handbrake or replay shortcuts.
 if(event.target?.id?.startsWith("camera-tune-"))return true;
 return false;
}
function installCameraPanel(){
 V("camera-adjust").onclick=toggleCameraPanel;V("replay-adjust").onclick=toggleCameraPanel;
 V("camera-tune-close").onclick=()=>closeCameraPanel(true);
 V("camera-tune-reset").onclick=()=>{resetCameraTune();syncCameraPanel()};
 for(const key of cameraFields)V("camera-tune-"+key).oninput=e=>{
  const view=currentCameraView();if(!cameraPanelOpen||!cameraPanelAllowed())return;
  cameraTune(view,{...cameraTunings[view],[key]:Number(e.target.value)},true);syncCameraPanel();
 };
}
/* END_CAMERA_TUNE_UI */
function cameraName(){return ze==="roof"?"roof":ze==="chase"?"chase":ze?"driver":"behind"}
function Xs(){try{localStorage.setItem("firPass.controls",JSON.stringify({auto:Be,fp:ze===true,camera:cameraName()}))}catch{}}
function cycleCamera(){
 ze=["bmw","ferrari"].includes(RallyStage.sedan.id)?(ze==="roof"?"chase":"roof"):(ze==="chase"?true:ze===true?false:ze===false?"roof":"chase");Xs();
 try{
  const url=new URL(location.href);url.searchParams.set("view",cameraName());
  history.replaceState(history.state,"",url.href);
 }catch{}
 st(ze==="roof"?"Roof camera":ze==="chase"?"Rear chase":ze?"First person":"Behind driver");
}function se(r,e){V(r).hidden=!e}function st(r){V("toast").textContent=r,se("toast",!0),clearTimeout(Ws),Ws=setTimeout(()=>se("toast",!1),1450)}function Ce(){let r=T.demo,replaying=!!rallyReplay;syncCameraPanel();
 V("camera").title="Change view (C) • "+(ze==="roof"?"Roof camera":ze==="chase"?"Rear chase":ze?"First person":"Behind driver");
 V("camera").setAttribute("aria-label",V("camera").title);
syncMenuMusic();se("hud",(r||In)&&!Se&&!T.done&&!replaying),se("menu",Se&&!replaying),se("finish",T.done&&!replaying),se("replay-panel",replaying);
 V("replay").disabled=!rallyTape?.playable;
 V("finish-replay-note").textContent=T.done&&rallyTape?.overflow?"This run exceeded the replay memory limit.":T.done&&!rallyTape?.playable?"No complete replay available for this run.":"";
 r&&se("roadside",!1),se("demo",r),se("hints",r),se("progress",!r&&!T.c.world),se("instruments",!r),se("stat",!r),se("touch",Pn&&!r&&!ke),se("recover",!r),V("mode").textContent=Be?"AUTO":"MANUAL",V("mode-pause").textContent=Be?"Gearbox: auto":"Gearbox: manual",V("brake-assist").textContent=brakeAssist?"Brake assist: on":"Brake assist: off",V("brake-assist").setAttribute("aria-pressed",String(brakeAssist)),syncVibrationSetting(),V("pad").textContent=Oe?"Connected • "+Oe.id.slice(0,55)+" · Stick / D-pad move · A selects · B returns":"Press a joypad button to connect.",V("waves").style.display=ee.muted?"none":"",V("mute").style.display=ee.muted?"":"none",V("sound").setAttribute("aria-pressed",String(!ee.muted)),V("sound").setAttribute("aria-label",ee.muted?"Enable driving sound":"Mute driving sound"),V("sound").title=ee.muted?"Enable driving sound (M)":"Mute driving sound (M)",ke?V("hints").innerHTML="<span><kbd>Stick / D-pad</kbd> Move</span><span><kbd>A / ✕</kbd> Select</span><span><kbd>B / ○</kbd> Back</span>":V("hints").innerHTML="<span><kbd>WASD</kbd> Drive</span><span><kbd>Q</kbd><kbd>E</kbd> Shift</span><span><kbd>C</kbd> View</span><span><kbd>Esc</kbd> Controls</span>",Xt=!0}
/* ROAD_FEEDBACK */
// Vibration is enabled at full intensity on a new install, when storage
// is unavailable, or when the saved value is invalid. Only an explicit
// saved Low/Off choice overrides the default.
const defaultRoadFeel=1;
function loadRoadFeel(){
 try{const saved=localStorage.getItem("firPass.feel");if(["0","0.5","1"].includes(saved))return Number(saved)}catch{}
 return defaultRoadFeel;
}
let feel=loadRoadFeel(),nextBuzz=0,nextPhoneBed=0,nextPhoneBump=0,buzzing=false,buzzTarget=null,impact=0,impactEnd=0,impactLength=1,brakeAssist=true;
try{brakeAssist=localStorage.getItem("firPass.brakeAssist")!=="off"}catch{}
function roadActuator(){
 const primary=Oe?.vibrationActuator;
 if(primary?.playEffect||primary?.pulse)return primary;
 return Array.from(Oe?.hapticActuators||[]).find(a=>a?.playEffect||a?.pulse)||null;
}
function phoneVibration(){
 return !Oe&&typeof Pn!=="undefined"&&Pn&&typeof navigator!=="undefined"&&typeof navigator.vibrate==="function";
}
function stopRoad(){
 nextBuzz=nextPhoneBed=nextPhoneBump=impact=impactEnd=0;
 if(buzzing)try{
  if(buzzTarget==="phone")navigator.vibrate(0);
  else if(buzzTarget?.reset)buzzTarget.reset()?.catch?.(()=>{});
  else buzzTarget?.pulse?.(0,0)?.catch?.(()=>{});
 }catch{}
 buzzing=false;buzzTarget=null;
}
function vibrationName(){return feel===1?"Full":feel===.5?"Low":"Off"}
function syncVibrationSetting(){
 const button=V("vibration");
 button.textContent="Vibration: "+vibrationName();
 button.setAttribute("aria-label","Vibration: "+vibrationName()+". Click to change intensity.");
 button.title="Road feedback and impacts. Full (default) / Low / Off. Requires a compatible controller or phone.";
}
function cycleVibration(){
 feel=feel===1?.5:feel===.5?0:1;stopRoad();
 try{localStorage.setItem("firPass.feel",String(feel))}catch{}
 syncVibrationSetting();st("Vibration "+vibrationName().toLowerCase());
}
function Ln(level,ms){
 const now=performance.now();
 if(level<impact*Y((impactEnd-now)/impactLength,0,1))return;
 impact=level;impactLength=ms;impactEnd=now+ms;nextBuzz=nextPhoneBump=0;
}
function roadMotors(car,now){
 const speed=Math.max(car.burnSpeed||0,Math.hypot(car.vel,car.side));
 if(car.airborne||speed<.3)return [0,0,0,0];
 const road=RallyStage.surface(car.c.stage,car.d);
 const local=RallyStage.roadFeelProfile(car,speed,road),rough=local.texture;
 const rolling=Y(speed/4,0,1)*(.58+.42*Y(speed/32,0,1));
 // Texture stays fixed to distance, including while backing up.
 const grain=.55+.26*Math.sin(2.13*car.d)+.19*Math.sin(5.71*car.d);
 const stroke=Y(Math.abs(car.bumpV||0)*.39+Math.abs(car.rough||0)*13+
   Math.abs(car.heave||0)*2+(car.landingShake||0)*.36,0,1);
 const lateral=Math.abs(car.side-1.38*car.slip)/Math.max(3,speed);
 const scrub=Y((lateral-.025)*2.6+Math.abs(car.slip*car.vel)/(16*Math.max(.4,road.grip))*.28,0,1);
 const frontContact=car.skid?.frontContact??car.vel,frontWheel=car.skid?.frontWheel??frontContact;
 const frontLock=car.skid&&Math.abs(frontContact)>.3?Y(1-Math.abs(frontWheel)/Math.abs(frontContact),0,1):0;
 // The assisted brake deliberately operates near 18% rolling slip. It is not
 // a locked tyre. Reserve high-energy chatter for real lock, not ABS duty alone.
 const lock=car.burnSpeed?Y(car.burnSpeed/16,0,1):Y((Math.max(car.rearLock||0,.8*frontLock)-.20)/.80,0,1);
 const abs=Y((car.skid?.absDuty||0)*4,0,1)*Y((frontLock-.15)/.45,0,1)*(.52+.48*Math.sin(now*.063));
 const fine=.010+rough*(.15+.36*grain)+.15*local.bump+.12*local.joint+.32*scrub+.21*lock+.24*abs;
 const heavy=.006+rough*(.085+.18*grain)+.43*stroke+.43*local.bump+.24*local.joint+(.032+.208*rough)*car.brake+.22*scrub+.14*lock+.15*abs;
 // Split underlying texture from actual transients: a phone has no amplitude control,
 // and sparse pavement cues must never delay a bump, slide, shift or contact.
 const event=rolling*Math.max(.75*local.bump,.70*local.joint,.62*stroke,.69*scrub,.68*lock,.40*abs);
 return [rolling*fine,rolling*heavy,rolling*rough,event];
}
function updateRoad(now){
 const motor=roadActuator(),phone=phoneVibration();
 if((!motor&&!phone)||!feel||Se||T.done||T.demo||document.hidden||T.airborne){stopRoad();return}
 if(now<nextBuzz)return;
 const [fine,heavy,bed,event]=roadMotors(T,now);
 const hit=impact*Y((impactEnd-now)/impactLength,0,1);
 if(!fine&&!hit){stopRoad();return}
 const weak=feel*Y(fine+.68*hit,0,1),strong=feel*Y(heavy+hit,0,1);
 try{
  if(motor){
   // Short overlapping commands stay responsive to the real surface and impacts.
   nextBuzz=now+33;buzzing=true;buzzTarget=motor;
   if(motor.playEffect)motor.playEffect("dual-rumble",{startDelay:0,duration:105,weakMagnitude:weak,strongMagnitude:strong})?.catch?.(()=>{});
   else motor.pulse(Math.max(weak,strong),105)?.catch?.(()=>{});
  }else{
   // Phones expose time, not strength. Split pulse density from the sampling
   // deadline: a real bump or impact can pre-empt a quiet stretch of tarmac.
   const transient=hit>0||event>.17;
   const packed=Y((bed-.07)/.31,0,1),loose=Y((bed-.38)/.22,0,1);
   const interval=transient?138:(520-365*packed-20*loose)*(feel===.5?1.34:1);
   nextBuzz=now+15;
   if((!transient&&bed<.05)||now<(transient?nextPhoneBump:nextPhoneBed))return;
   nextPhoneBed=now+interval;
   if(transient)nextPhoneBump=now+138;
   buzzing=true;buzzTarget="phone";
   // Average the rolling load for a stable pulse length; sampling tyre grain
   // only when a pulse fires aliases different roads at different frame rates.
   const ms=transient?12+66*Math.max(weak,strong):12+feel*(1.2+22*bed+1.4*packed*(1-loose)+14*Math.min(.17,event));
   const accepted=navigator.vibrate(Math.round(ms));
   if(accepted===false){buzzing=false;buzzTarget=null;nextBuzz=now+1000}
  }
 }catch{buzzing=false;buzzTarget=null;nextBuzz=now+1000}
}
/* END_ROAD_FEEDBACK */
let fullscreenAttempted=false;
function rallyFullscreen(manual=false){
 // The browser requires a real gesture (keyboard, mouse or touch click).
 // Do not consume the one automatic attempt on gamepad polling or synthetic input.
 if(!manual&&(fullscreenAttempted||navigator.userActivation?.isActive===false))return;
 const root=document.documentElement,active=document.fullscreenElement||document.webkitFullscreenElement;
 const request=root&&(root.requestFullscreen||root.webkitRequestFullscreen),exit=document.exitFullscreen||document.webkitExitFullscreen;
 if(!manual&&active){fullscreenAttempted=true;return}
 if(!manual&&!request){fullscreenAttempted=true;return}
 fullscreenAttempted=true;
 const fail=()=>{if(manual)st("Fullscreen unavailable in this browser")};
 try{
  const action=active&&manual?exit:request,receiver=active&&manual?document:root;
  if(!action){fail();return}
  const result=action.call(receiver);if(result?.catch)result.catch(fail);
 }catch{fail()}
}
function bt(r=!1){if(rallyReplay)replayExit(false);T.reset(r);rallyTape=r||T.c.world?null:new RallyRunTape(T);Se=!1;Tt=performance.now();se("toast",!1);syncMenuMusic(true);ee.update(T,r);if(!r)ee.wake();rallyFullscreen();if(!r&&ke&&ee.ctx?.state==="suspended")st("Click to enable sound");Ce()}function rt(r){if(rallyReplay){replayPause(r);return}if(r)stopRoad();T.done||(Se=r,fe.clear(),Tt=performance.now(),ee.update(T,r||T.demo),Ce(),r||T.demo||ee.wake())}function toggleBrakeAssist(){
 brakeAssist=!brakeAssist;try{localStorage.setItem("firPass.brakeAssist",brakeAssist?"on":"off")}catch{}
 st(brakeAssist?"Brake assist on":"Direct brake pressure");Ce();
}
function toggleGearbox(){Be=!Be;T.override=0;Xs();st(Be?"Automatic gearbox":"Manual paddles");Ce()}function wt(r){
 if(rallyReplay)return;
 if(r==="KeyJ"){cycleVibration();return}
if(T.demo&&menuGatePending()&&["Enter","KeyW","KeyA","KeyD","KeyS","KeyZ","Space","KeyQ","KeyE"].includes(r)&&navigator.userActivation?.isActive!==false){unlockMenuMusic();return}if(r==="Escape"||r==="KeyP"){rt(!Se);return}if(r==="KeyR"){bt();return}if(r==="Backspace"){rallyTape?.capture(T,true);T.recover()&&(rallyTape?.capture(T,true),fe.clear(),Se&&rt(!1),Ln(.19,70),st("Back on the road"),Ce());return}if(r==="Enter"){if(T.demo){WorldMenu.open();return}Se?rt(!1):T.done&&bt();return}if(r==="KeyM"){ee.toggle(!T.demo),Ce();syncMenuMusic(true);return}if(r==="KeyF"){if(!T.demo)ee.wake();else syncMenuMusic(true);rallyFullscreen(true);Ce();return}if(!(Se||T.done)){if(!T.demo&&ee.wake(),r==="KeyC"&&cycleCamera(),r==="KeyG"&&toggleGearbox(),r==="KeyH"&&(In=!In),r==="KeyV"){bt(!0);return}if(["KeyW","KeyA","KeyD","KeyS","KeyZ","Space","KeyQ","KeyE"].includes(r)&&(T.demo?bt():rallyFullscreen()),r==="KeyQ"||r==="KeyE"){let e=T.change(r==="KeyQ"?-1:1,Be);T.deny>0?st("Shift blocked"):e&&Ln(.25,55)}Ce()}}function Vl(){rallyTape?.seal(T);let r=T.c.stage?"firPass.tour.v1."+T.c.stage.id:"firPass.v1",e=0;try{e=parseFloat(localStorage.getItem(r))||0,(!e||T.clock<e)&&localStorage.setItem(r,T.clock)}catch{}V("result").textContent=Di(T.clock),V("best").textContent=(e&&e<=T.clock?"Best  "+Di(e):"Personal best")+"   /   "+T.hits+" barrier contacts   /   Press Enter or A to drive again",Ce(),ee.update(T,!0),Ln(.48,165)}/* HANDLING_SETTINGS */
const handlingFields=["steeringSensitivity","handlingBalance"],handlingIds=["steering-sensitivity","handling-balance"];
const handlingLabels=[["Very low","Low","Normal","High","Very high"],["More understeer","Understeer","Balanced","Oversteer","More oversteer"]];
let handlingSettings={steeringSensitivity:0,handlingBalance:0};
try{const saved=JSON.parse(localStorage.getItem("firPass.handling")||"null");if(saved)for(const key of handlingFields)handlingSettings[key]=rallyHandlingLevel(saved[key])}catch{}
function syncHandlingSettings(){
 for(let j=0;j<2;j++){
  const el=V(handlingIds[j]),level=handlingSettings[handlingFields[j]],label=handlingLabels[j][level+2];
  el.value=String(level);el.setAttribute("aria-valuetext",label);V(handlingIds[j]+"-value").textContent=label;
 }
}
function changeHandlingSetting(j,value){
 handlingSettings[handlingFields[j]]=rallyHandlingLevel(value);saveHandlingSettings();
}
function saveHandlingSettings(){
 try{localStorage.setItem("firPass.handling",JSON.stringify(handlingSettings))}catch{}
 syncHandlingSettings();
}
function installHandlingSettings(){
 for(let j=0;j<2;j++)V(handlingIds[j]).oninput=e=>changeHandlingSetting(j,Number(e.target.value));
 V("handling-reset").onclick=()=>{handlingSettings={steeringSensitivity:0,handlingBalance:0};saveHandlingSettings()};
 syncHandlingSettings();
}
function handlingSettingsKey(event){
 // Allow native arrows, Home/End and Space on the focused controls. Escape
 // continues to resume the game. Never propagate a wheel/pedal input.
 if(!Se)return false;
 const id=event.target?.id;
 return (handlingIds.includes(id)||id==="handling-reset")&&event.code!=="Escape";
}
/* END_HANDLING_SETTINGS */
/* GAMEPAD_MENU */
const padMenu={scope:null,focus:null,direction:null,repeatAt:0};
function padMenuScope(){
 if(V("garage")?.open)return "garage";
 if(!V("world-map-panel").hidden)return "worldmap";if(!V("stage-tour").hidden)return "tour";
 if(rallyReplay)return "replay";
 if(T.done)return "finish";
 if(Se)return "pause";
 if(T.demo)return "preview";
 return null;
}
function padMenuItems(scope){
 if(scope==="garage")return [...V("cars").children,V("accept-car"),V("spin-car"),V("close-car")];
 const ids=scope==="preview"?["drive","menu-music-enable","stage-open","garage-open","install-app","mode","camera","camera-adjust","sound","full","pause"]:
 scope==="pause"?["resume","recover","restart","watch","stage-pause","garage-pause","world-pause","mode-pause","brake-assist","vibration","steering-sensitivity","handling-balance","handling-reset"]:
 scope==="finish"?["again","replay","stage-finish","garage-finish"]:
 scope==="replay"?["replay-play","replay-restart","replay-back5","replay-next5","replay-view-cinematic","replay-view-chase","replay-view-driver","replay-view-behind","replay-view-roof","replay-adjust","replay-sound","replay-exit"]:["stage-back"];
 const a=ids.map(V);
 if(scope==="tour")a.push(...V("stage-list").querySelectorAll("button"));
 return a.filter(b=>b&&!b.hidden&&!b.disabled&&(typeof b.getClientRects!=="function"||b.getClientRects().length>0));
}
function clearPadFocus(){padMenu.focus?.removeAttribute?.("data-pad-focus");padMenu.focus=null;padMenu.scope=null;padMenu.direction=null;padMenu.repeatAt=0}
function showPadFocus(b,scope){
 if(!b)return;
 padMenu.focus?.removeAttribute?.("data-pad-focus");
 padMenu.focus=b;b.setAttribute("data-pad-focus","true");b.focus?.({preventScroll:true});
 b.scrollIntoView?.({block:"nearest",inline:"nearest"});
 // Stage focus only previews; a single A press activates the stage.
 if(scope==="garage"&&b.dataset?.car)b.click();
}
function movePadFocus(items,dir){
 const i=items.indexOf(padMenu.focus),start=items[i];
 if(!start)return items[0];
 const horizontal=dir==="left"||dir==="right",sign=dir==="left"||dir==="up"?-1:1;
 const rect=start.getBoundingClientRect?.();
 if(rect){
  const x=rect.left+rect.width/2,y=rect.top+rect.height/2;let best=null,score=Infinity;
  for(const b of items){if(b===start)continue;const r=b.getBoundingClientRect?.();if(!r)continue;
   const dx=r.left+r.width/2-x,dy=r.top+r.height/2-y,forward=sign*(horizontal?dx:dy),cross=Math.abs(horizontal?dy:dx);
   if(forward<=4)continue;const v=forward+cross*3+cross*cross/(forward+1);
   if(v<score){score=v;best=b}
  }if(best)return best;
 }
 return items[(i+sign+items.length)%items.length];
}
function runPadMenu(o,pressed,edges){
 const scope=padMenuScope();if(scope==="worldmap"){WorldMenu.pad(o,pressed,edges);return true;}if(!scope){clearPadFocus();return false}
 if(scope==="garage")garageAxis=o.axes[2]||0;
 const items=padMenuItems(scope);if(!items.length)return true;
 if(padMenu.scope!==scope){
  clearPadFocus();padMenu.scope=scope;
  const initial=scope==="garage"?items.find(b=>b.getAttribute("aria-pressed")==="true"):scope==="tour"?items.find(b=>b.dataset?.id&&b.getAttribute("aria-pressed")==="true"):items[0];
  showPadFocus(initial||items[0],scope);
 }else if(!items.includes(padMenu.focus))showPadFocus(items[0],scope);
 const ax=o.axes[0]||0,ay=o.axes[1]||0;
 let x=(+!!pressed[15]-+!!pressed[14]),y=(+!!pressed[13]-+!!pressed[12]);
 if(!x&&!y&&Math.max(Math.abs(ax),Math.abs(ay))>.55){if(Math.abs(ax)>Math.abs(ay))x=Math.sign(ax);else y=Math.sign(ay)}
 const dir=x?(x>0?"right":"left"):y?(y>0?"down":"up"):null,now=performance.now();
 if(dir&&(!padMenu.direction||dir!==padMenu.direction||now>=padMenu.repeatAt)){
  const j=scope==="pause"?handlingIds.indexOf(padMenu.focus?.id):-1;
  if(j>=0&&x)changeHandlingSetting(j,handlingSettings[handlingFields[j]]+Math.sign(x));
  else showPadFocus(movePadFocus(items,dir),scope);
  padMenu.repeatAt=now+(dir!==padMenu.direction?330:130);
 }
 padMenu.direction=dir;
 if(cameraPanelOpen&&edges[1]&&(scope==="replay"||scope==="preview")){closeCameraPanel(true);return true}
 if(scope==="replay"&&edges[1]){V("replay-exit").click();return true}
 if(scope==="replay"&&edges[9]){V("replay-play").click();return true}
 if(scope==="replay"&&edges[3]){replayCycle();return true}
 if(edges[1]||edges[9]){
  if(scope==="garage")V("close-car").click();else if(scope==="tour")V("stage-back").click();
  else if(scope==="pause")V("resume").click();
  else if(scope==="finish")V("replay").click();
  else if(edges[9])V("pause").click();
 }else if(edges[0]||(scope==="preview"&&padMenu.focus===V("drive")&&edges[7])){
  if(scope==="garage"&&padMenu.focus?.dataset?.car){padMenu.focus.click();showPadFocus(V("accept-car"),scope)}else if(scope==="tour"&&padMenu.focus?.dataset?.id)padMenu.focus.click();
  else if(scope==="pause"&&handlingIds.includes(padMenu.focus?.id))showPadFocus(movePadFocus(items,"down"),scope);
  else padMenu.focus?.click();
 }
 return true;
}
function Zs(){
 let r=fe.has("KeyA"),e=fe.has("KeyD"),t=+fe.has("KeyW"),n=+fe.has("KeyS"),i=e-r,s=+fe.has("KeyZ"),a=+fe.has("Space"),o=null;
 try{o=Array.from(navigator.getGamepads?.()||[]).find(l=>l?.connected)}catch{}
 if(Oe?.index!==o?.index){garageAxis=0;stopRoad();if(Oe&&!o&&!T.demo)rt(!0);Oe=o;ke=!!Oe;Wt=[];clearPadFocus();Ce()}
 if(o){
  Oe=o;const prior=Wt,c=Array.from(o.buttons,p=>p.value),h=c.map((p,g)=>p>.52&&!prior[g]);Wt=c.map(p=>p>.52);
  if(!ke&&(h.some(Boolean)||Math.abs(o.axes[0]||0)>.55||Math.abs(o.axes[1]||0)>.55)){ke=true;Ce()}
  if(ke&&runPadMenu(o,Wt,h))return{turn:0,gas:0,brake:0,slide:0,back:0,auto:Be,brakeAssist};
  let l=o.axes[0]||0,u=Y((Math.abs(l)-.105)/.895,0,1),f=+!!Wt[15]-!!Wt[14]||Math.sign(l)*(.55*u+.45*u*u);
  Math.abs(f)>Math.abs(i)&&(i=f);
  // Standard mapping: face buttons shift like a rally controller. Shoulder
  // paddles remain aliases; a held direction cannot queue duplicate shifts.
  const upHeld=Wt[0]||Wt[5],downHeld=Wt[2]||Wt[4],up=upHeld&&!(prior[0]||prior[5]),down=downHeld&&!(prior[2]||prior[4]);
  let d={3:"KeyC",8:"KeyR",9:"Escape",10:"KeyJ",12:"KeyH",13:"Backspace"};
  for(let[p,g]of Object.entries(d))h[p]&&wt(g);
  if(!padMenuScope()&&!h[8]&&!h[9]&&upHeld!==downHeld&&(up||down))wt(up?"KeyE":"KeyQ");
  t=Math.max(t,c[7]||0);n=Math.max(n,c[6]||0);
  // B/Circle alone is the pad handbrake. Reserve the right stick/R3 for camera.
  a=Math.max(a,c[1]||0);
 }
 if(padMenuScope())return{turn:0,gas:0,brake:0,slide:0,back:0,auto:Be,brakeAssist};
 return{turn:i,gas:t,brake:n,slide:a,back:s,auto:Be,brakeAssist,...handlingSettings};
}
/* END_GAMEPAD_MENU */
/* TOUR_UI */
/* Real in-game event selection. Links are shareable and a reload releases the old
   renderer/audio context before allocating the next one on memory-limited phones. */
let garageAxis=0;
/* GARAGE_STUDIO */
// The same current fleet descriptors, packs and atlas bytes that drive races.
// Thumbnails are generated by this renderer; see tools/trace_garage.cjs.
const garageIdentity={"i20":{"mesh":"2db412106d90cea80da7174664e644fd3a36da9ba035cc4e252934531e109a69","paint":"ef8f552b8bebd04289f44a35a556b7ac9dac825f7ff637fe657a499fa4f2c8a3","thumb":"i20-view-840c7c37ea2072f7.webp","thumbSha":"840c7c37ea2072f72b06801da2ee3ba1677da1092650d8c41584b11d045cafe3"},"a3":{"mesh":"158bed89f3da9e6de87a155ad91ec376d8b96a1e7c10dcce81c1a55cf1268754","paint":"3d24ad26ea71610505a1da6ee8c66fe62d9e9ce3fea5d68501c057cee0f1ed3a","thumb":"a3-view-8995f0df08b25911.webp","thumbSha":"8995f0df08b25911dc564ea6bfe700496ee2c731226224e16b9e226ac5fb8f38"},"gr":{"mesh":"9d1c7f9d772a9137ce49edcdeb8e36fe3fd4358a6a1fa2503af71d2e3bfb1326","paint":"9f253aedfc157329059592324d0fcd228ebe9e68a5709bafb15001e0e475f435","thumb":"gr-view-83e9b37801d0eb62.webp","thumbSha":"83e9b37801d0eb62235299071513956ecaa6ea99440dddc84b4cf1b57819202d"},"works":{"mesh":"94a04b6fb418597276723c8ba0081d6c9112d63fbef11eba6930b2c464e28e89","paint":"3ed993d370b199e30a48e4a44df81efdb0dc1a289cf46cd94196230cc601d2c1","thumb":"subaru22b-v54-view-d68450d7c9555405.webp","thumbSha":"d68450d7c9555405d31fbc7dc6f6991f72b78149b7ef8aa1f4b9ed5b0bdc2d9d"}};
const studioProj=`
uniform vec4 view;
vec3 cameraAxis(){return normalize(vec3(view.xy,.31));}
vec3 cameraSide(){return vec3(-view.y,view.x,0.);}
vec3 cameraUp(){return cross(cameraAxis(),cameraSide());}
vec3 cameraEye(){return vec3(0.,0.,.48)+cameraAxis()*7.5;}
vec4 showProjection(vec3 p){
 vec3 rel=p-vec3(0.,0.,.48),toward=cameraAxis();
 float depth=7.5-dot(rel,toward),aspect=max(.4,view.z);
 float halfH=max(1.69,2.85/aspect);
 return vec4(dot(rel,cameraSide())*7.5/(halfH*aspect),
 dot(rel,cameraUp())*7.5/halfH,1.0168067*depth-.4033613,depth);
}`;
const studioShadow=`
vec3 studioKey(){return normalize(vec3(-.43,.32,.844));}
vec3 lightSide(){return normalize(cross(vec3(0.,0.,1.),studioKey()));}
vec3 lightUp(){return cross(studioKey(),lightSide());}
vec3 shadowCoords(vec3 p){return vec3(dot(p,lightSide())/7.4+.5,dot(p,lightUp())/7.4+.5,.5-dot(p,studioKey())/9.);}
`;
const studioPCF=`
uniform highp sampler2DShadow studioDepth;
float studioVisibility(vec3 p,float bias){
 vec3 q=shadowCoords(p);float total=0.;
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
  float w=3.-float(max(abs(i),abs(j)));
  total+=w*texture(studioDepth,vec3(q.xy+vec2(float(i),float(j))/512.*1.65,q.z-bias));
 }
 return total/35.;
}`;
const studioVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;
layout(location=1) in vec4 norm;
layout(location=2) in vec4 color;
layout(location=3) in vec2 uv;
out vec3 P,N,C;
out float ao;out vec2 st;flat out int part;
${studioProj}
void main(){
 gl_Position=showProjection(p);P=p;N=norm.xyz;C=color.rgb;ao=norm.w;st=uv;part=int(color.a*255.+.5)%32;
}`;
const studioFS=`#version 300 es
precision highp float;
in vec3 P,N,C;in float ao;in vec2 st;flat in int part;
uniform sampler2D paint;
uniform int hasPaint;
out vec4 pixel;
${studioProj}${studioShadow}${studioPCF}
const float pi=3.14159265;
vec3 linearColour(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 displayColour(vec3 c){
 c=max(c,vec3(0.));float peak=max(c.r,max(c.g,c.b));
 // Hue-preserving highlight shoulder: no white vinyl or bright red channel
 // reaches the framebuffer's hard clip, and nearby paint detail survives.
 float mapped=peak<=.68?peak:.68+.32*(peak-.68)/(.32+peak-.68);
 return pow(c*min(1.,mapped/max(peak,.0001)),vec3(1./2.2));
}
vec3 fresnel(vec3 f0,float v){return f0+(1.-f0)*pow(1.-clamp(v,0.,1.),5.);}
float ggx(float nH,float rough){float a=max(.055,rough*rough),a2=a*a,d=nH*nH*(a2-1.)+1.;return a2/(pi*d*d);}
float smith(float nV,float nL,float rough){float a=rough*rough,k=(a+1.)*(a+1.)*.125;return nV/(nV*(1.-k)+k)*nL/(nL*(1.-k)+k);}
vec3 directBRDF(vec3 f0,float rough,float nV,float nL,float nH,float vH){return fresnel(f0,vH)*ggx(nH,rough)*smith(nV,nL,rough)/max(.06,4.*nV*nL);}
// A neutral photographic cyclorama: elongated ceiling strips, broad key and
// side strip panels reflect on the actual normals. Rough materials blur their
// edges rather than inheriting the highly reflective body clearcoat.
float panel(vec3 r,vec3 axis,vec3 side,float w,float h,float blur){
 vec3 up=normalize(cross(axis,side));
 float q=dot(r,axis);
 vec2 p=vec2(dot(r,side),dot(r,up))/max(.045,q);
 return smoothstep(.025,.12,q)*(1.-smoothstep(w,w+blur,abs(p.x)))*(1.-smoothstep(h,h+blur,abs(p.y)));
}
vec3 studioIBL(vec3 r,float rough){
 float b=.032+.38*rough*rough;
 vec3 key=studioKey(),side=lightSide();
 float sky=.055+.22*smoothstep(-.10,.86,r.z);
 float panelA=panel(r,key,side,.44,.85,b);
 float panelB=panel(r,normalize(vec3(.91,-.28,.36)),normalize(vec3(.28,.91,0.)),.28,.64,b);
 float panelC=panel(r,normalize(vec3(-.31,-.9,.36)),normalize(vec3(.9,-.31,0.)),.16,.60,b);
 float strip=panel(r,vec3(0.,0.,1.),vec3(1.,0.,0.),.13,1.7,b);
 return vec3(sky)+vec3(2.1,2.07,2.0)*panelA+vec3(1.7,1.78,1.86)*panelB+vec3(.92)*panelC+vec3(1.05)*strip;
}
void main(){
 vec3 V=normalize(cameraEye()-P),n=normalize(N);if(dot(n,V)<0.)n=-n;
 float nV=max(.04,dot(n,V)),nL=max(0.,dot(n,studioKey()));vec3 H=normalize(V+studioKey()),R=reflect(-V,n);
 float nH=max(dot(n,H),0.),vH=max(.025,dot(V,H));
 vec4 sampledPaint=(part==17||(hasPaint==2&&(part==9||part==19||part==20)))&&hasPaint!=0?texture(paint,st):vec4(C,1.);
 if(part==17&&sampledPaint.a<.48)discard;
 vec3 tint=sampledPaint.rgb;
 float blueBody=(hasPaint==2&&part==17&&st.x>.00390625&&st.x<.25390625&&st.y>.00390625&&st.y<.25390625)?smoothstep(.07,.18,tint.b-tint.r)*smoothstep(.035,.13,tint.b-tint.g):0.;
 tint=mix(tint,clamp(vec3(tint.r+0.142*tint.b,tint.g*0.420,tint.b*0.650),0.,1.),blueBody);
 bool tailOptic=hasPaint==2&&P.y<-1.75&&abs(P.x)>.34&&P.z>.64&&P.z<.94&&(part==9||part==19||part==2);
 vec2 ch=P.xz*vec2(83.,112.),cf=fract(ch);float fp=max(fwidth(ch.x),fwidth(ch.y));
 float resolve=1.-smoothstep(.42,1.15,fp);
 float prism=mix(.65,.33+.42*(.5+.5*cos(ch.x*6.2831853))+.44*(1.-smoothstep(.19,.48,length((cf-.5)*vec2(.92,1.15))))-.19*smoothstep(.40,.49,max(abs(cf.x-.5),abs(cf.y-.5))),resolve);
 if(tailOptic&&part!=2)tint*=.61+.66*prism;
 bool paintLike=part==0||part==12||part==13||part==17;
 bool metal=part==3||part==14||part==5;
 bool glass=part==2,rubber=part==4,lens=part>=8&&part<=11||part==15||part==16||part==18||(hasPaint==2&&part==19);
 float tone=max(tint.r,max(tint.g,tint.b));
 float gloss=part==17?smoothstep(.055,.33,tone):1.;
 float rough=paintLike?mix(mix(.64,.255,gloss),0.320,blueBody*gloss):metal?(part==5?.37:.24):glass?.15:rubber?.89:lens?.23:part==1?.59:.76;
 float metalness=metal?(part==5?.22:.82):part==18?.16:0.;
 vec3 albedo=linearColour(tint),f0=mix(vec3(.04),albedo,metalness);
 float loc=clamp(.20+.93*ao,.24,1.),ground=.76+.24*smoothstep(.015,.49,P.z);
 float occlusion=loc*ground,vis=studioVisibility(P+n*.014,.0022);
 vec3 fill=vec3(.59+.24*max(n.z,0.)+.21*max(n.x,0.)+.19*max(-n.y,0.));
 vec3 key=vec3(1.04,1.02,.99)*nL*(.28+.72*vis),F=fresnel(f0,nV);
 vec3 refl=studioIBL(R,rough);
 vec3 diffuse=albedo*(1.-metalness)*(1.-F)*(fill+key)*occlusion;
 vec3 spec=refl*F*(.48+.52*loc)*(1.-.72*rough)+directBRDF(f0,rough,nV,nL,nH,vH)*key*.59;
 float clear=paintLike?mix(.22,.86,gloss)*mix(1.,0.740,blueBody):0.;
 vec3 coatF=fresnel(vec3(.043),nV)*clear;
 vec3 coat=studioIBL(R,mix(.18,0.148,blueBody))*coatF*.84*mix(1.,0.600,blueBody)+directBRDF(vec3(.043),.22,nV,nL,nH,vH)*key*.40*clear;
 vec3 col=(diffuse+spec*(1.-.36*clear))*(1.-coatF)+coat;
 if(glass){
  // Reflect the studio while preserving the actual interior/cage behind a
  // tinted pane. Geometry is composited in a separate sorted glass pass.
  vec3 fg=fresnel(vec3(.041),nV);
  col=studioIBL(R,.13)*(.15+.80*fg)+linearColour(tint)*.19;
  float alpha=(hasPaint==2?.65:hasPaint!=0?.75:.62)+.18*pow(1.-nV,2.5)+.045*smoothstep(-.2,.6,R.z);
  if(hasPaint==2){float lampCover=smoothstep(1.47,1.73,abs(P.y))*(1.-smoothstep(.99,1.06,P.z));alpha=mix(alpha,.24,lampCover);if(tailOptic){alpha=mix(alpha,.11+.12*prism,lampCover);col*=.50+.55*prism;}}
  pixel=vec4(displayColour(col),alpha);return;
 }
 // Preserve tyre tread, carbon slots and black wheel spokes in the neutral fill.
 col+=vec3(.0045)*(1.-smoothstep(.10,.46,tone))*loc*(.64+.36*max(n.z,0.));
 if(rubber)col=col*.90+vec3(.0058)*loc;
 if(part==6||part==7)col*=.68;
 if(tailOptic&&part!=2)col=col*(.75+.36*prism)+refl*.06*prism*resolve;
 pixel=vec4(displayColour(col),1.);
}`;
const studioDepthVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;
layout(location=2) in vec4 color;
layout(location=3) in vec2 uv;
out vec2 st;flat out int part;
${studioShadow}
void main(){gl_Position=vec4(shadowCoords(p)*2.-1.,1.);st=uv;part=int(color.a*255.+.5)%32;}`;
const studioDepthFS=`#version 300 es
precision highp float;
in vec2 st;flat in int part;
uniform sampler2D paint;
uniform int hasPaint;
void main(){if(hasPaint!=0&&part==17&&texture(paint,st).a<.48)discard;}`;
const studioFloorVS=`#version 300 es
precision highp float;
out vec3 P;
${studioProj}
void main(){
 vec2 pos=vec2(float(gl_VertexID&1),float((gl_VertexID&2)/2))*2.-1.;
 P=vec3(pos*3.8,-.012);gl_Position=showProjection(P);
}`;
const studioFloorFS=`#version 300 es
precision highp float;
in vec3 P;uniform vec4 wheels;
out vec4 pixel;
${studioShadow}${studioPCF}
void main(){
 float shadow=1.-studioVisibility(P,.0015);
 float under=exp(-pow(P.x/.93,4.)-pow(P.y/2.17,4.));
 float contacts=0.;
 for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2){
  vec2 t=(P.xy-wheels.xy*vec2(float(i),float(j)))/vec2(.24,.32);
  contacts=max(contacts,exp(-dot(t,t)));
 }
 float opacity=clamp(.33*shadow+.25*under+.43*contacts,0.,.81);
 opacity*=1.-smoothstep(3.12,3.76,max(abs(P.x),abs(P.y)));
 pixel=vec4(.012,.017,.020,opacity);
}`;
function garageMesh(g,bytes){
 if(bytes.byteLength<24||String.fromCharCode(...new Uint8Array(bytes,0,8))!=="FIRCAR01")throw Error("Unknown car mesh");
 const v=new DataView(bytes),n=v.getUint32(8,true),count=v.getUint32(12,true),solid=v.getUint32(16,true),stride=v.getUint32(20,true);
 if(n!==g.vertices||count!==3*g.triangles||stride!==(g.paint?32:24)||!solid||solid%3||solid>=count||24+n*stride+4*count!==bytes.byteLength)throw Error("Incomplete car mesh");
 const vertices=new Uint8Array(bytes,24,n*stride),indices=new Uint32Array(bytes,24+n*stride,count);
 const glass=new Float32Array(count-solid),sorted=new Uint32Array(count-solid),order=[];
 for(let k=0;k<count;k+=3){
  let x=0,y=0,z=0;
  for(let j=0;j<3;j++){
   const i=indices[k+j];if(i>=n)throw Error("Car index out of range");
   if((vertices[i*stride+23]%32===2)!==(k>=solid))throw Error("Car material ranges do not match");
   if(k>=solid){const at=24+i*stride;x+=v.getFloat32(at,true);y+=v.getFloat32(at+4,true);z+=v.getFloat32(at+8,true);}
  }
  if(k>=solid){const a=k-solid;glass[a]=x/3;glass[a+1]=y/3;glass[a+2]=z/3;order.push(a);}
 }
 return {vertices,indices,solid,stride,glass,sorted,order};
}
async function garageVerified(file,expected){
 const raw=await (await ks(file)).arrayBuffer();
 if(expected&&globalThis.crypto?.subtle){
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",raw)),x=>x.toString(16).padStart(2,"0")).join("");
  if(digest!==expected)throw Error("Car preview failed its asset integrity check");
 }
 return raw;
}
function turntable(menu){
 const canvas=V("showroom"),hint=V("car-status"),toggle=V("spin-car");
 let gl,program,floorProgram,shadowProgram,vao,floorVao,vertices,indices,tex,shadowTex,shadowTarget,angle=.83,drag=null,last=0,frame=0,serial=0,model,buffers,drawn;
 let auto=!matchMedia("(prefers-reduced-motion: reduce)").matches;
 function sync(){toggle.textContent=auto?"Pause rotation":"Auto rotate";toggle.setAttribute("aria-pressed",String(auto))}
 sync();toggle.onclick=()=>{auto=!auto;sync()};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX;auto=false;sync()};
 canvas.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.014;drag=e.clientX}};
 canvas.onlostpointercapture=()=>drag=null;
 canvas.onkeydown=e=>{if(["ArrowRight","ArrowLeft"].includes(e.key)){e.preventDefault();angle+=e.key==="ArrowRight"?.18:-.18;auto=false;sync()}};
 function compile(vs,fs){
  const p=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(p,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;
 }
 function setup(){
  gl=canvas.getContext("webgl2",{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true,depth:true});
  if(!gl)throw Error("WebGL unavailable");
  program=compile(studioVS,studioFS);floorProgram=compile(studioFloorVS,studioFloorFS);shadowProgram=compile(studioDepthVS,studioDepthFS);
  vao=gl.createVertexArray();floorVao=gl.createVertexArray();vertices=gl.createBuffer();indices=gl.createBuffer();tex=gl.createTexture();
  shadowTex=gl.createTexture();shadowTarget=gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE0+1);gl.bindTexture(gl.TEXTURE_2D,shadowTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,512,512,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  gl.bindFramebuffer(gl.FRAMEBUFFER,shadowTarget);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowTex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Studio depth unavailable");
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
  gl.useProgram(program);gl.uniform1i(gl.getUniformLocation(program,"paint"),0);gl.uniform1i(gl.getUniformLocation(program,"studioDepth"),1);
  gl.useProgram(floorProgram);gl.uniform1i(gl.getUniformLocation(floorProgram,"studioDepth"),1);
 }
 function shadows(hasPaint){
  gl.bindFramebuffer(gl.FRAMEBUFFER,shadowTarget);gl.viewport(0,0,512,512);
  gl.useProgram(shadowProgram);gl.uniform1i(gl.getUniformLocation(shadowProgram,"paint"),0);gl.uniform1i(gl.getUniformLocation(shadowProgram,"hasPaint"),hasPaint?1:0);gl.bindVertexArray(vao);gl.disable(gl.BLEND);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.drawElements(gl.TRIANGLES,buffers.solid,gl.UNSIGNED_INT,0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 function sortedGlass(){
  const {glass,order,indices:ix,sorted,solid}=buffers,sx=Math.sin(angle),sy=Math.cos(angle);
  order.sort((i,j)=>(glass[i]-glass[j])*sx+(glass[i+1]-glass[j+1])*sy+(glass[i+2]-glass[j+2])*.31);
  for(let i=0;i<order.length;i++){const q=solid+order[i];sorted[i*3]=ix[q];sorted[i*3+1]=ix[q+1];sorted[i*3+2]=ix[q+2];}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,solid*4,sorted);
 }
 function render(now){
  if(!menu.open){frame=0;return;}
  frame=requestAnimationFrame(render);
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
  if(Math.abs(garageAxis)>.18){angle+=dt*garageAxis*3;auto=false;sync()}
  else if(auto)angle+=dt*.49;
  const w=Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)),h=Math.round(canvas.clientHeight*Math.min(2,devicePixelRatio));
  if(!model||!w||!h)return;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  else if(drawn===angle)return;
  drawn=angle;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const view=p=>gl.uniform4f(gl.getUniformLocation(p,"view"),Math.sin(angle),Math.cos(angle),w/h,0);
  // Ground shadow is emitted behind the actual body; opacity is composited
  // onto the surrounding studio background. Use correct premultiplied alpha.
  gl.activeTexture(gl.TEXTURE0+1);gl.bindTexture(gl.TEXTURE_2D,shadowTex);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.useProgram(floorProgram);view(floorProgram);gl.uniform4f(gl.getUniformLocation(floorProgram,"wheels"),model.track??.785,model.half??1.275,0,0);
  gl.bindVertexArray(floorVao);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.depthMask(true);gl.disable(gl.BLEND);
  gl.useProgram(program);view(program);gl.bindVertexArray(vao);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(gl.getUniformLocation(program,"hasPaint"),model===RallyStage.fleet.works?2:model.paint?1:0);
  gl.drawElements(gl.TRIANGLES,buffers.solid,gl.UNSIGNED_INT,0);
  sortedGlass();gl.enable(gl.BLEND);gl.depthMask(false);
  gl.drawElements(gl.TRIANGLES,buffers.indices.length-buffers.solid,gl.UNSIGNED_INT,buffers.solid*4);
  gl.depthMask(true);gl.disable(gl.BLEND);
 }
 menu.addEventListener("close",()=>{serial++;garageAxis=0;cancelAnimationFrame(frame);frame=0;model=null;buffers=null;drag=null});
 canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();cancelAnimationFrame(frame);frame=0;model=null;buffers=null;gl=null;hint.textContent="3D preview interrupted";});
 return async id=>{
  if(model===RallyStage.fleet[id])return;
  angle=.83;
  const ticket=++serial,g=RallyStage.fleet[id],identity=garageIdentity[id];model=null;canvas.style.opacity=0;hint.textContent="Loading car…";
  try{
   if(!gl)setup();
   const compressed=await garageVerified(g.file,g.sha256);
   const raw=await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
   if(ticket!==serial)return;
   const data=garageMesh(g,raw);
   const bitmap=g.paint?await createImageBitmap(new Blob([await garageVerified(g.paint,identity?.mesh===g.sha256?identity.paint:null)],{type:"image/webp"}),{premultiplyAlpha:"none",colorSpaceConversion:"none"}):null;
   if(ticket!==serial){bitmap?.close();return;}
   gl.bindVertexArray(vao);
   gl.bindBuffer(gl.ARRAY_BUFFER,vertices);gl.bufferData(gl.ARRAY_BUFFER,data.vertices,gl.STATIC_DRAW);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.indices,gl.DYNAMIC_DRAW);
   for(const [i,size,type,start] of [[0,3,gl.FLOAT,0],[1,4,gl.SHORT,12],[2,4,gl.UNSIGNED_BYTE,20],[3,2,gl.FLOAT,24]]){
    if(i===3&&!bitmap){gl.disableVertexAttribArray(i);continue;}
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,i===1||i===2,data.stride,start);
   }
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
   for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   if(bitmap){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);bitmap.close();}
   else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
   gl.generateMipmap(gl.TEXTURE_2D);
   buffers=data;shadows(!!g.paint);model=g;drawn=null;last=performance.now();canvas.style.opacity=1;hint.textContent="";
   if(!frame)frame=requestAnimationFrame(render);
  }catch(err){if(ticket===serial){hint.textContent="3D preview unavailable";gl=null;}console.warn(err);}
 };
}
/* END_GARAGE_STUDIO */

function garageUI(){
 const menu=V("garage"),cards=V("cars"),active=RallyStage.sedan.id;
 const choices=[
 ["works","Subaru Impreza 22B STi","Balanced","Even steering and predictable grip."],
 ["i20","Hyundai i20 WRC","Agile","Quick turn-in with gentler acceleration."],
 ["gr","Toyota GR Yaris Rally1","Attack","Strong acceleration and extra cornering grip."],
 ["a3","Audi A3 Sportback","Pegasus 3 · Concept","Steadier at speed with slower rotation."]];
 if(T.c.world)choices.push(["bmw","BMW M4 F82","Street · RWD","A fast road coupe with measured turn-in."],["ferrari","LaFerrari concept","Street · Hypercar","High-performance road car with sharp response."]);
 let picked=active;const preview=turntable(menu);
 function choose(id){
  picked=id;preview(id);
  for(const b of cards.children)b.setAttribute("aria-pressed",String(b.dataset.car===id));
  V("accept-car").textContent=id===active?"Keep car":"Drive this car";
  V("car-note").textContent=id===active?"Current car":T.demo||T.done?"Opens in chase view":"Changing cars restarts this stage";
 }
 for(const [id,name,tag,desc] of choices){
  const b=document.createElement("button");b.type="button";b.dataset.car=id;
  const tile=garageIdentity[id],current=RallyStage.fleet[id];
  b.innerHTML=(tile?.mesh===current.sha256?'<img alt="" src="assets/'+tile.thumb+'">':'')+'<small>'+tag+'</small><strong>'+name+'</strong><span>'+desc+'</span>';
  b.onclick=()=>choose(id);cards.append(b);
 }
 for(const from of ["open","pause","finish"])V("garage-"+from).onclick=()=>{
  choose(active);menu.showModal();cards.querySelector('[aria-pressed=true]').focus();
 };
 V("close-car").onclick=()=>menu.close();
 menu.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape"){e.preventDefault();menu.close()}});
 V("accept-car").onclick=()=>{
  if(active===picked){menu.close();return}
  const url=new URL(location.href);
  url.searchParams.set("car",picked);url.searchParams.set("view","chase");if(T.c.world){url.searchParams.set("x",T.c.pose.x.toFixed(3));url.searchParams.set("z",T.c.pose.y.toFixed(3));}
  try{localStorage.setItem("firPass.car",picked)}catch{}
  location.assign(url.href);
 };
}

function stageUI(){
 const current=RallyStage.active(),catalog=RallyStage.all,menu=V("stage-tour"),list=V("stage-list");
 let picked=current,wasPaused=false,returnTo=null,listed=false,launching=false;
 // First two values are fingerprints of the actual V55 Subaru 22B chase renders.
 // The final two values give the
 // actual full-stage vertical range (metres) and 65 equally spaced z samples
 // from the physical driving road, normalized to 0–35. No pack fetch for browsing.
 const artwork={
  "fir-pass":["aa5fe83a8ddc","65337fc2142f",10,"clsjcbdffeddgkjhfeehjjjmrqmhdcgnvzytmiea659eijie82015afjmnmhb8aej"],
  "ouninpohja":["54b5bd819ca6","5540f7671b71",22,"036aemjjkkkijd988a668bliknqtxsqnljkd99bdgjmpwwsqnlihhb876654579cf"],
  "fafe":["26fcfd89540d","f1eb5b2b61b7",43,"dgikllmnopomkjhgec9865421001368bdgikmpstuwxyzzzzywtqonmlkihgjfeed"],
  "monte-lerno":["081524921a81","9576f239465d",46,"47adgiknomkjhfdcbcdfimqtwxywvtqnljhfdc9766789bdeeb741001344579bei"],
  "turini-entrevaux":["01c76ada5c97","529361ceb697",159,"011233445566778899abbcddefghhiijjkklmmnopqqrrssstttuuvvvvwwxxxyyz"],
  "vargasen":["054aca5a5975","f8556224bd6d",23,"0358bdfgjmpoligda74346789bdgnjkkkjheccdb99begijlortxzxvvtronmkhfd"],
  "panzerplatte":["64d7c917e7ae","59bec838ccec",14,"16bgjlmptvsnifdb95200269diouxxvtrpnkjklmptwxzzxsle96688888abbbcfk"],
  "sweet-lamb":["970f39431c7c","5f9be024b408",44,"suvwxyyzzyywvuqmjgeca8953222210001235679bdeghijlnqtwxyzzzyxvusqol"]
 };
 const seq=it=>String(catalog.indexOf(it)+1).padStart(2,"0"),stageNumber=it=>"SS "+seq(it),dist=it=>(it.length/1000).toFixed(2)+" km";
 const photo=(it,size)=>artwork[it.id]?"assets/stage-tour/roadbook/"+it.id+"-"+size+"-"+artwork[it.id][size==="scene"?0:1]+".webp":"";
 const urlFor=it=>{const u=new URL(location.href);for(const k of ["mode","x","z"])u.searchParams.delete(k);if(it.id==="fir-pass")u.searchParams.delete("stage");else u.searchParams.set("stage",it.id);u.searchParams.set("start","1");return u.href};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function routeTrace(it){
  const p=it.path.trim().split(/\s+/).map(v=>v.split(",").map(Number)).filter(a=>a.length===2&&a.every(Number.isFinite));
  if(p.length<2)return "";
  // Orient start → finish horizontally but preserve the handedness, real bends
  // and aspect ratio. The old fixed 120 × 58 north-up box wasted ~90% of the map.
  const first=p[0],end=p[p.length-1],dx=end[0]-first[0],dy=end[1]-first[1],mag=Math.hypot(dx,dy)||1,c=dx/mag,s=dy/mag;
  const local=p.map(([x,y])=>[(x-first[0])*c+(y-first[1])*s,-(x-first[0])*s+(y-first[1])*c]);
  const xx=local.map(pt=>pt[0]),yy=local.map(pt=>pt[1]),a=Math.min(...xx),b=Math.max(...xx),t=Math.min(...yy),u=Math.max(...yy);
  // Viewbox itself follows the route's true aspect; preserveAspectRatio avoids
  // distorted schematics at every breakpoint. Map panel has a restrained grid.
  const w=320,h=76,z=Math.min((w-24)/Math.max(.01,b-a),(h-17)/Math.max(.01,u-t));
  const pts=local.map(([x,y])=>[(w/2+(x-(a+b)/2)*z).toFixed(2),(h/2+(y-(t+u)/2)*z).toFixed(2)]);
  const q=pts[0],r=pts[pts.length-1],line=pts.map(n=>n.join(",")).join(" ");
  return '<svg viewBox="0 0 320 76" role="img" aria-label="'+esc(it.name)+', playable route from start to finish"><polyline points="'+line+'" fill="none" stroke="#0b1014" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><polyline points="'+line+'" fill="none" stroke="#ffd148" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+q[0]+'" cy="'+q[1]+'" r="4.2" fill="#89edbb" stroke="#12171c" stroke-width="1.5"/><rect x="'+(+r[0]-4.3)+'" y="'+(+r[1]-4.3)+'" width="8.6" height="8.6" fill="#f9faf5" stroke="#12171c" stroke-width="1.4"/></svg>';
 }
 function elevation(it){
  const info=artwork[it.id];if(!info)return "";
  const z=Array.from(info[3],s=>parseInt(s,36)),p=z.map((n,i)=>(3+194*i/(z.length-1)).toFixed(1)+","+(56-49*n/35).toFixed(1)).join(" ");
  // Profile axes deliberately differ: x = stage distance, y = local elevation.
  return '<svg viewBox="0 0 200 61" preserveAspectRatio="none" role="img" aria-label="Elevation along '+esc(it.name)+': '+info[2]+' metres of relief"><polygon points="3,60 '+p+' 197,60" fill="#204441" stroke="none"/><polyline points="'+p+'" fill="none" stroke="#8bdec7" stroke-width="2.3" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>';
 }
 function buildIndex(){
  if(listed)return;listed=true;
  V("stage-count").textContent=String(catalog.length).padStart(2,"0")+" stages";
  list.innerHTML=catalog.map(it=>{
   const country=it.id==="fir-pass"?"Original":it.country,img=photo(it,"index");
   return '<button type="button" data-id="'+esc(it.id)+'" aria-pressed="false" tabindex="-1" aria-label="'+esc(stageNumber(it)+', '+it.name+', '+country+'. '+it.surface+', '+dist(it))+'">'+(img?'<img class="rb-thumbnail" width="150" height="92" decoding="async" alt="" src="'+img+'">':'<span class="rb-thumbnail" aria-hidden="true"></span>')+'<span class="rb-row-copy"><small>'+stageNumber(it)+' <span>·</span> '+esc(country)+'</small><b>'+esc(it.name)+'</b></span><i class="rb-row-mark" aria-hidden="true"></i></button>';
  }).join("");
 }
 function select(it){
  picked=it;
  for(const b of list.querySelectorAll("button")){const match=b.dataset.id===it.id;b.setAttribute("aria-pressed",String(match));b.tabIndex=match?0:-1;}
  const staged=it.id===current.id,info=artwork[it.id],hero=V("stage-hero");
  // Sending each image URL only after an intentional preview keeps all seven
  // other full-size images off the network. If unavailable offline all routing,
  // route traces, profiles and actions still work without an image.
  if(hero.dataset.stage!==it.id){hero.dataset.stage=it.id;hero.style.backgroundImage=info?'url("'+photo(it,"scene")+'"),url("'+photo(it,"index")+'")':"none";}
  V("stage-map").innerHTML=routeTrace(it);V("stage-profile").innerHTML=elevation(it);
  V("stage-relief").textContent=info?info[2]+" m range":"";
  V("stage-ranking").textContent=stageNumber(it)+" / "+String(catalog.length).padStart(2,"0");
  V("stage-status").textContent=staged?"Current stage":"Preview";V("stage-status").dataset.loaded=String(staged);
  V("stage-region").textContent=it.event;V("stage-title").textContent=it.name;
  V("stage-distance").textContent=dist(it);V("stage-surface").textContent=it.surface;V("stage-conditions").textContent=it.condition;V("stage-summary").textContent=it.summary;
  const pb=(()=>{try{return Number(localStorage.getItem(it.id==="fir-pass"?"firPass.v1":"firPass.tour.v1."+it.id))||0}catch{return 0}})();
  V("stage-pb").textContent=pb>0?Di(pb):"Not set";
 }
 function close(){menu.hidden=true;if(!wasPaused&&Se&&!T.done)rt(false);returnTo?.focus?.()}
 function open(e){
  launching=false;returnTo=e?.currentTarget;wasPaused=Se;if(!T.done&&!Se)rt(true);
  buildIndex();menu.hidden=false;select(current);V("stage-briefing").scrollTop=0;
  const active=Array.from(list.querySelectorAll("button")).find(b=>b.dataset.id===current.id);
  active?.focus?.({preventScroll:true});active?.scrollIntoView?.({block:"nearest",inline:"nearest"});
 }
 function launch(it){
  if(launching||!it)return;
  launching=true;select(it);
  if(it.id===current.id&&!T.c.world){menu.hidden=true;clearPadFocus();bt();return}
  location.assign(urlFor(it));
 }
 list.onclick=e=>{const b=e.target.closest("button");if(b?.dataset.id)launch(RallyStage.find(b.dataset.id));};
 // Mouse hover shows the roadbook without committing; touch scrolling and
 // controller focus never launch a stage.
 list.addEventListener("pointerover",e=>{const b=e.target.closest("button");if(!launching&&e.pointerType==="mouse"&&b?.dataset.id&&picked.id!==b.dataset.id)select(RallyStage.find(b.dataset.id));});
 // Keyboard/controller focus previews without launching. Clear stale pad focus.
 menu.addEventListener("focusin",e=>{
  const b=e.target?.closest?.("button");if(!b)return;
  if(typeof padMenu!=="undefined"&&padMenu.scope==="tour"&&padMenu.focus!==b){padMenu.focus?.removeAttribute?.("data-pad-focus");padMenu.focus=b;}
  if(b.dataset.id&&b.dataset.id!==picked.id)select(RallyStage.find(b.dataset.id));
 });
 for(const name of ["stage-open","stage-pause","stage-finish"])V(name).onclick=open;
 V("stage-back").onclick=close;
 menu.addEventListener("keydown",e=>{
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();return;}
  const here=document.activeElement;
  if(here?.dataset?.id){
   const buttons=Array.from(list.querySelectorAll("button")),at=buttons.indexOf(here);
   const inc=({ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1})[e.key];
   if(inc||e.key==="Home"||e.key==="End"){
    e.preventDefault();const n=e.key==="Home"?0:e.key==="End"?buttons.length-1:(at+inc+buttons.length)%buttons.length,b=buttons[n];
    b.focus({preventScroll:true});if(picked.id!==b.dataset.id)select(RallyStage.find(b.dataset.id));b.scrollIntoView?.({block:"nearest",inline:"nearest"});
   }else if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!e.repeat)launch(RallyStage.find(here.dataset.id));}
  }
  if(e.key==="Tab"){const first=V("stage-back"),last=Array.from(list.querySelectorAll("button")).find(b=>b.dataset.id===picked.id);if(e.shiftKey&&here===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&here===last){e.preventDefault();first.focus();}}
  e.stopPropagation();
 });
 if(current.id!=="fir-pass"&&!T.c.world){document.title=current.name+" • Rally World";Ui(".brand b").textContent=current.name;Ui(".brand .mono").textContent=stageNumber(current)+"  /  "+dist(current).toUpperCase();Ui("#menu .stamp").textContent=stageNumber(current)+"  /  "+current.name;Ui("#finish .stamp").textContent=current.name+"  /  FINISH";V("road").setAttribute("aria-label",current.name+" 3D rally stage")}
}
/* END_TOUR_UI */
/* PLAYER_REPLAY_UI */
/* Finish replay controls. The completed player car T is preserved throughout;
 * only the separate timeline state is sent to the renderer/audio system. */
let rallyTape=null,rallyReplay=null;
const replayViewNames={cinematic:"Cinematic",chase:"Chase",driver:"Cockpit",behind:"Behind driver",roof:"Roof camera"};
function replayAudioBaseline(state){
 // Reset occurrence counters before seeking, so a forward scrub does not
 // fire every skipped landing/impact or a false change of gear.
 ee.count=state.hits||0;ee.landingCount=state.landingCount||0;ee.landingImpact=0;ee.update(state,true);
}
function replaySync(){
 if(!rallyReplay)return;
 const session=rallyReplay,state=session.state,ended=session.time>=session.tape.duration;
 const text=(id,value)=>{const el=V(id);if(el.textContent!==value)el.textContent=value;};
 const attr=(el,key,value)=>{if(el.getAttribute(key)!==value)el.setAttribute(key,value);};
 const range=V("replay-timeline");if(range.max!==String(session.tape.duration))range.max=String(session.tape.duration);
 range.value=String(session.time);attr(range,"aria-valuetext",Di(session.time)+" of "+Di(session.tape.duration));
 text("replay-elapsed",Di(session.time));text("replay-total",Di(session.tape.duration));
 text("replay-speed",Math.round(Math.hypot(state.vel,state.side)*3.6)+" km/h");
 text("replay-gear",state.gear<0?"R":"G"+state.gear);text("replay-clock",Di(state.clock));
 text("replay-play",ended?"Play again":session.playing?"Pause":"Play");
 attr(V("replay-play"),"aria-label",ended?"Play replay again":session.playing?"Pause replay":"Play replay");
 text("replay-sound",ee.muted?"Sound off":"Sound on");attr(V("replay-sound"),"aria-pressed",String(!ee.muted));
 for(const view of rallyReplayViews)attr(V("replay-view-"+view),"aria-pressed",String(session.view===view));
 text("replay-status",ended?"Replay complete":session.playing?"Playing":"Paused");syncCameraPanel();
}
function replayStart(){
 if(!T.done||!rallyTape?.playable)return;
 rallyReplay=new RallyReplaySession(rallyTape);fe.clear();clearPadFocus();stopRoad();
 V("replay-stage").textContent=T.c.stage?.name||"Fir Pass";
 V("replay-result").textContent="Stage result "+Di(T.clock)+" · "+T.hits+" barrier contacts";
 Tt=performance.now();replaySync();Ce();replayAudioBaseline(rallyReplay.state);rallyReplay.audioReset=false;
 ee.update(rallyReplay.state,false);ee.wake();V("replay-play").focus();Xt=true;
}
function replayExit(focus=true){
 if(!rallyReplay)return;
 rallyReplay=null;fe.clear();clearPadFocus();stopRoad();Tt=performance.now();
 replayAudioBaseline(T);Ce();if(focus)V("replay").focus();Xt=true;
}
function replayPause(paused=true){
 if(!rallyReplay)return;
 if(!paused&&rallyReplay.time>=rallyReplay.tape.duration)rallyReplay.seek(0);
 rallyReplay.playing=!paused;Tt=performance.now();fe.clear();
 if(rallyReplay.audioReset){replayAudioBaseline(rallyReplay.state);rallyReplay.audioReset=false;}
 ee.update(rallyReplay.state,paused);if(!paused)ee.wake();replaySync();Xt=true;
}
function replaySeek(time,pause=false){
 if(!rallyReplay)return;
 if(pause)rallyReplay.playing=false;
 rallyReplay.seek(time);Tt=performance.now();replayAudioBaseline(rallyReplay.state);rallyReplay.audioReset=false;
 ee.update(rallyReplay.state,!rallyReplay.playing);if(rallyReplay.playing)ee.wake();replaySync();Xt=true;
}
function replayView(view){if(rallyReplay){rallyReplay.setView(view);replaySync();Xt=true;}}
function replayCycle(){if(rallyReplay)replayView(rallyReplayViews[(rallyReplayViews.indexOf(rallyReplay.view)+1)%rallyReplayViews.length]);}
function replaySound(){if(rallyReplay){ee.toggle(rallyReplay.playing);replaySync();}}
function replayKey(event){
 if(!rallyReplay)return false;
 // Native range keyboard semantics and focused button activation stay intact.
 if(event.altKey||event.ctrlKey||event.metaKey)return true;
 const tag=event.target?.tagName;
 if(event.code==="Tab"||event.code==="Enter"&&tag==="BUTTON"||event.code==="Space"&&tag==="BUTTON"||
   tag==="INPUT"&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"].includes(event.code))return true;
 let handled=true;
 switch(event.code){
  case "Escape":replayExit();break;
  case "Space":case "Enter":case "KeyP":if(!event.repeat)replayPause(rallyReplay.playing);break;
  case "ArrowLeft":replaySeek(rallyReplay.time-5);break;
  case "ArrowRight":replaySeek(rallyReplay.time+5);break;
  case "Home":replaySeek(0);break;
  case "End":replaySeek(rallyReplay.tape.duration);break;
  case "KeyR":if(!event.repeat){replaySeek(0);replayPause(false)}break;
  case "KeyC":if(!event.repeat)replayCycle();break;
  case "KeyM":if(!event.repeat)replaySound();break;
  case "KeyF":if(!event.repeat)rallyFullscreen(true);break;
  default:handled=false;
 }
 if(handled){event.preventDefault();clearPadFocus();}
 // Even unassigned keys never reach the live vehicle while watching.
 return true;
}
function installReplayUI(){
 V("replay").onclick=replayStart;
 V("replay-exit").onclick=()=>replayExit();
 V("replay-play").onclick=()=>replayPause(rallyReplay.playing);
 V("replay-restart").onclick=()=>{replaySeek(0);replayPause(false)};
 V("replay-back5").onclick=()=>replaySeek(rallyReplay.time-5);
 V("replay-next5").onclick=()=>replaySeek(rallyReplay.time+5);
 V("replay-sound").onclick=replaySound;
 V("replay-timeline").oninput=e=>replaySeek(Number(e.target.value),true);
 for(const view of rallyReplayViews)V("replay-view-"+view).onclick=()=>replayView(view);
}
/* END_PLAYER_REPLAY_UI */
function Hl(){for(let[r,e]of Object.entries({camera:"KeyC",sound:"KeyM",full:"KeyF",mode:"KeyG",pause:"Escape",drive:"Enter",resume:"Escape",recover:"Backspace",roadside:"Backspace",restart:"KeyR",again:"KeyR"}))V(r).onclick=t=>{t.currentTarget.blur(),wt(e)};V("watch").onclick=()=>T.c.world?WorldMenu.home():bt(!0);installReplayUI();installCameraPanel();installHandlingSettings();V("menu-music-enable").onclick=()=>unlockMenuMusic();V("mode-pause").onclick=t=>{t.currentTarget.blur();toggleGearbox()};V("brake-assist").onclick=t=>{t.currentTarget.blur();toggleBrakeAssist()};V("vibration").onclick=()=>cycleVibration();addEventListener("keydown",r=>{if(WorldMenu.key(r)||handlingSettingsKey(r)||cameraPanelKey(r)||replayKey(r))return;let e=Gs[r.code]||r.code;r.altKey||r.ctrlKey||r.metaKey||r.repeat||e==="Enter"&&r.target.tagName==="BUTTON"||(["Space","Backspace","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(r.code)&&r.preventDefault(),["KeyW","KeyA","KeyS","KeyD","KeyZ","KeyQ","KeyE","Space","KeyR","Backspace","KeyP","KeyV","KeyF","KeyM","KeyG","KeyC","KeyH","KeyJ","Escape","Enter"].includes(e)&&(ke=!1,clearPadFocus(),fe.add(e),wt(e)))}),addEventListener("keyup",r=>fe.delete(Gs[r.code]||r.code)),addEventListener("blur",()=>{fe.clear(),T.demo||rt(!0)}),document.addEventListener("visibilitychange",()=>{document.hidden&&(fe.clear(),!T.demo&&rt(!0))}),addEventListener("resize",()=>Xt=!0),document.addEventListener("fullscreenchange",()=>Xt=!0),document.addEventListener("webkitfullscreenchange",()=>Xt=!0),addEventListener("pointerdown",r=>{if(r.pointerType==="touch"&&!Pn&&(Pn=!0,ke=!1,Ce()),r.target===V("road")){if(rallyReplay)return;if(!T.demo)ee.wake();let e=Ei(Cn,r.clientX,r.clientY);e&&!T.demo?wt(e):Ce()}}),V("road").addEventListener("pointermove",r=>{let e=T.demo||rallyReplay?null:Ei(Cn,r.clientX,r.clientY);V("road").style.cursor=e?"pointer":"default",V("road").title=e?e==="KeyQ"?"Downshift (Q)":"Upshift (E)":""});for(let r of document.querySelectorAll("[data-key]")){let e=r.dataset.key;r.onpointerdown=t=>{r.setPointerCapture(t.pointerId),fe.add(e),r.classList.add("down"),wt(e)},r.onlostpointercapture=()=>{fe.delete(e),r.classList.remove("down")}}V("road").addEventListener("webglcontextlost",r=>{r.preventDefault(),rt(!0),st("Graphics interrupted")}),V("road").addEventListener("webglcontextrestored",()=>location.reload())}function Ks(r){let e=Zs(),elapsed=Math.max(0,(r-Tt)*.001),t=Math.min(elapsed,.115);
 if(rallyReplay){
  Tt=r;stopRoad();const replay=rallyReplay;pollChaseCamera(Oe,t,r);
  if(replay.advance(elapsed))Xt=true; // Replay keeps real time even if a graphics frame is late.
  if(Xt){
   if(replay.audioReset){replayAudioBaseline(replay.state);replay.audioReset=false}
   const frame=replay.frame(innerWidth/innerHeight,cameraTunings.chase,cameraTunings);
   Cn=[];if(replay.playing)Et.observe(elapsed*1000);Et.paint(frame);Xt=false;ee.update(replay.state,!replay.playing);replaySync();
  }
  requestAnimationFrame(Ks);return;
 }
 pollChaseCamera(Oe,t,r);T.chaseSettings=cameraTunings.chase;T.interiorSettings=cameraTunings;if(Tt=r,!Se&&!T.done&&!V("garage").open){if(T.c.world&&!document.hidden)RallyWorldWeather.advance(T,elapsed);let n=T.hits,land=T.landingCount||0,i=Math.max(1,Math.ceil(t*120)),contact=0;for(let s=0;s<i&&!T.done;s++){const serial=T.impactSerial||0;T.tick(t/i,e);if((T.impactSerial||0)!==serial)contact=Math.max(contact,Y(T.lastImpactStrength||0,0,1));rallyTape?.capture(T)}contact>0?Ln(contact,65+115*contact):T.hits>n&&Ln(.94,180);T.landingCount>land&&Ln(Math.min(.85,.17*T.lastLanding),Math.min(180,70+T.lastLanding*15)),T.done&&Vl(),Xt=!0}updateRoad(performance.now());if(Xt){if(!Se&&!T.done&&!V("garage").open)Et.observe(elapsed*1000);let n=T.frame(innerWidth/innerHeight,ze);Cn=n.chase?[]:Es(n,innerWidth,innerHeight),Et.paint(n),Xt=!1,ee.update(T,Se||T.done||T.demo),T.demo||(V("gear").textContent=T.gear<0?"R":T.gear,V("gear").style.color=T.rev>(T.demo?7420:8250)?"#ff614a":"var(--gold)",V("speed").textContent=Math.round(Math.hypot(T.vel,T.side)*3.6),V("clock").textContent=Di(T.clock),V("distance").textContent=T.c.world?WorldMenu.distance(T):T.d<0?Math.round(-T.d)+" m before start":(T.d/1e3).toFixed(2)+" / "+(T.c.length/1e3).toFixed(2)+" km",se("roadside",T.off>.86&&Math.abs(T.vel)<2.5&&T.gear>0),V("roadside").textContent=ke?"D-pad \u2193   Recover car":Pn?"Recover car":"Backspace   Recover car",Ui("#progress i").style.width=100*Math.max(0,T.d)/T.c.length+"%",T.c.world&&WorldMenu.hud(T))}requestAnimationFrame(Ks)}async function Gl(){let selectedStage=RallyStage.active();if(RallyWorld.enabled()){Ui("#boot h1").textContent="Rally World";Ui("#boot .stamp").textContent="OPEN WORLD";V("message").textContent="Generating world…"}else if(selectedStage.id!=="fir-pass"){Ui("#boot h1").textContent=selectedStage.name;Ui("#boot .stamp").textContent=selectedStage.event.toUpperCase()}let r=await Vs(e=>Ui("#load i").style.width=Math.round(e*100)+"%");V("message").textContent="Preparing the cockpit\u2026",T=new Sn(r["course.json"]),Et=Hs(V("road"),r),Hl(),stageUI(),garageUI(),WorldMenu.install(),Ce(),se("boot",!1),directStageStart&&(directStageStart=false,bt(),(()=>{try{const u=new URL(location.href);u.searchParams.delete("start");history.replaceState(history.state,"",u.href)}catch{}})()),location.search.includes("qa=1")&&(window.stageTest={run:T,game:Et,action:wt,controls:Zs,get levers(){return Cn},get chase(){return{...cameraTunings.chase,mode:cameraModes.chase}},get cameras(){return Object.fromEntries(Object.keys(cameraTunings).map(view=>[view,{...cameraTunings[view],mode:cameraModes[view]}]))},get replay(){return rallyReplay?{time:rallyReplay.time,duration:rallyReplay.tape.duration,playing:rallyReplay.playing,view:rallyReplay.view,s:rallyReplay.state.d,clock:rallyReplay.state.clock,hitCount:rallyReplay.state.hits,gear:rallyReplay.state.gear,rpm:rallyReplay.state.rev,length:rallyReplay.tape.length}:null},get tape(){return rallyTape?{length:rallyTape.length,duration:rallyTape.duration,playable:rallyTape.playable,bytes:rallyTape.bytes}:null},get data(){return{fp:ze===true,view:cameraName(),auto:Be,brakeAssist,feel,handling:{...handlingSettings},paused:Se,hits:T.hits,yaw:T.yaw,off:T.off,lat:T.lat,recoveries:T.recoveries,gear:T.gear,speed:T.vel,rpm:T.rev,d:T.d,demo:T.demo,live:ee.live,hud:In,joy:!!Oe,error:Et.error(),audio:ee.ctx?.state,node:ee.node?.constructor.name}}}),Tt=performance.now(),Ks(Tt)}installMenuMusic();Gl().catch(r=>{menuMusic.sync(false);console.error(r),V("message").textContent=r.message,se("boot",!0)});})();

// Present genuine GPU RGBA8 readback to a normal DOM canvas on software adapters.
// No synthetic geometry or alternate mathematical computation.
export function rgbaFrame(raw,width,height){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width>1920||height>1080||!ArrayBuffer.isView(raw)||raw.byteLength!==width*height*4)throw Error('INVALID_GPU_RGBA_FRAME');
 return new Uint8ClampedArray(new Uint8Array(raw.buffer,raw.byteOffset,raw.byteLength));
}
export function pixelHash(raw){let h=2166136261;for(const v of raw)h=Math.imul(h^v,16777619)>>>0;return h;}
export function softwarePresenter(canvas){
 const context=canvas.getContext('2d',{alpha:false});if(!context)throw Error('PRESENTATION_2D_UNAVAILABLE');
 let latest=null;
 return {present(raw,width,height){const rgba=rgbaFrame(raw,width,height);if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;context.putImageData(new ImageData(rgba,width,height),0,0);latest={width,height,hash:pixelHash(rgba),bytes:rgba.length};return {...latest};},
 evidence(){if(!latest)return null;const data=context.getImageData(0,0,latest.width,latest.height).data;return {...latest,visibleHash:pixelHash(data)};}};
}

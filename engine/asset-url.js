// Resolve the same art from the dojo, the career and the standalone build.
export function pixelAsset(path){
 return new URL(path,import.meta.url).href;
}

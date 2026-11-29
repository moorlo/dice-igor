declare module "three/examples/jsm/loaders/FBXLoader.js" {
  import { Loader } from "three";
  import { LoadingManager, Object3D } from "three";
  export class FBXLoader extends Loader {
    constructor(manager?: LoadingManager);
    load(url: string, onLoad: (object: Object3D) => void, onProgress?: (event: ProgressEvent) => void, onError?: (error: unknown) => void): void;
    loadAsync(url: string, onProgress?: (event: ProgressEvent) => void): Promise<Object3D>;
  }
}

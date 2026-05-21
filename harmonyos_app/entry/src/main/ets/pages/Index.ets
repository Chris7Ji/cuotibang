import { abilityAccessCtrl, common } from '@kit.AbilityKit';
import { BusinessError } from '@kit.BasicServicesKit';
import { webview } from '@kit.ArkWeb';

@Entry
@Component
struct Index {
  private controller: webview.WebviewController = new webview.WebviewController();
  private uiContext: UIContext = this.getUIContext();

  aboutToAppear(): void {
    webview.WebviewController.setWebDebuggingAccess(true);

    const context = this.uiContext.getHostContext() as common.UIAbilityContext;
    abilityAccessCtrl
      .createAtManager()
      .requestPermissionsFromUser(context, ['ohos.permission.CAMERA'])
      .catch((error: BusinessError) => {
        console.error(`Failed to request camera permission. Code: ${error.code}, message: ${error.message}`);
      });
  }

  build() {
    Column() {
      Web({ src: $rawfile('index.html'), controller: this.controller })
        .javaScriptAccess(true)
        .domStorageAccess(true)
        .fileAccess(true)
        .onlineImageAccess(true)
        .zoomAccess(false)
        .onPermissionRequest((event) => {
          if (!event) {
            return;
          }

          event.request.grant(event.request.getAccessibleResource());
        })
    }
    .height('100%')
    .width('100%')
    .backgroundColor('#F8FBFF')
  }
}

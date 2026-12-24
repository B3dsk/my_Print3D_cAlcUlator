import UIKit
import WebKit

private var slovak: Bool {
    Locale.preferredLanguages.first?.lowercased().split(separator: "-").first == "sk"
}

final class Calculator: UIViewController, WKUIDelegate, WKScriptMessageHandler {
    private var printPage: WKWebView?
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let text = message.body as? String else { return }
        if message.name == "backup" {
            let url = FileManager.default.temporaryDirectory.appendingPathComponent("B3D-backup.json")
            do {
                try text.write(to: url, atomically: true, encoding: .utf8)
                present(UIActivityViewController(activityItems: [url], applicationActivities: nil), animated: true)
            } catch { NSLog("Backup failed") }
        } else {
            let page = WKWebView(frame: view.bounds)
            printPage = page
            page.navigationDelegate = self
            page.loadHTMLString("<meta charset='utf-8'><style>body{font:18px -apple-system;padding:40px}h2{color:#146550}.row{display:flex;justify-content:space-between;padding:18px 0;border-bottom:1px solid #ddd;break-inside:avoid}span{overflow-wrap:anywhere;max-width:70%}</style>" + text, baseURL: nil)
        }
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "quote")
        config.userContentController.add(self, name: "backup")
        view.backgroundColor = .systemBackground
        let script = WKUserScript(source: "window.b3dLanguage = '\(slovak ? "sk" : "en")';",
                                  injectionTime: .atDocumentStart, forMainFrameOnly: true)
        config.userContentController.addUserScript(script)
        let web = WKWebView(frame: view.bounds, configuration: config)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.uiDelegate = self
        view.addSubview(web)
        let root = Bundle.main.bundleURL
        web.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let dialog = UIAlertController(title: "B3D", message: message, preferredStyle: .alert)
        dialog.addAction(UIAlertAction(title: slovak ? "Zrušiť" : "Cancel", style: .cancel) { _ in completionHandler(false) })
        dialog.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        present(dialog, animated: true)
    }
}

extension Calculator: WKNavigationDelegate {
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        let printer = UIPrintInteractionController.shared
        printer.printFormatter = webView.viewPrintFormatter()
        printer.present(animated: true) { [weak self] _, _, _ in self?.printPage = nil }
    }
}

final class App: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = Calculator()
        window?.makeKeyAndVisible()
        return true
    }
}
UIApplicationMain(CommandLine.argc, CommandLine.unsafeArgv, nil, NSStringFromClass(App.self))

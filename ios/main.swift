import UIKit
import WebKit

private var sk: Bool { Bundle.main.preferredLocalizations.first == "sk" }
private func local(_ slovak: String, _ english: String) -> String { sk ? slovak : english }

final class App: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, configurationForConnecting session: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: nil, sessionRole: session.role)
        config.delegateClass = StudioScene.self
        return config
    }
}

final class StudioScene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = Calculator()
        self.window = window
        window.makeKeyAndVisible()
    }
}

private final class Bridge: NSObject, WKScriptMessageHandler {
    weak var owner: Calculator?
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.isFileURL == true else { return }
        owner?.receive(message.name, message.body)
    }
}

private final class StudioTab: UIControl {
    override var isHighlighted: Bool {
        didSet { alpha = isHighlighted ? 0.55 : 1 }
    }
}

final class Calculator: UIViewController, WKUIDelegate, WKNavigationDelegate {
    private let tabs = UIStackView()
    private var web: WKWebView!
    private let green = UIColor(red: 0.06, green: 0.43, blue: 0.34, alpha: 1)
    private let state = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        .appendingPathComponent("studio-v2.json")
    private func highlight(_ index: Int) {
        for item in tabs.arrangedSubviews {
            let active = item.tag == index
            item.tintColor = active ? UIColor { $0.userInterfaceStyle == .dark ? .systemMint : UIColor(red:0.06,green:0.43,blue:0.34,alpha:1) } : .secondaryLabel
            item.backgroundColor = active ? item.tintColor.withAlphaComponent(0.13) : .clear
            item.accessibilityTraits = active ? [.button, .selected] : .button
            (item.viewWithTag(100) as? UILabel)?.textColor = item.tintColor
        }
    }
    private var snapshotError = false

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red:0.09,green:0.15,blue:0.14,alpha:1) : .white }
        let config = WKWebViewConfiguration()
        let bridge = Bridge()
        bridge.owner = self
        for key in ["quote","backup","snapshot","tab","welcome","privacy"] {
            config.userContentController.add(bridge, name: key)
        }
        let source = "window.b3dLanguage = '\(sk ? "sk" : "en")'; document.addEventListener('DOMContentLoaded',()=>document.documentElement.classList.add('native'));"
        config.userContentController.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        if let backup = try? Data(contentsOf: state) {
            let restore = "try { if (!localStorage.b3d_v2) localStorage.b3d_v2 = new TextDecoder().decode(Uint8Array.from(atob('\(backup.base64EncodedString())'),c=>c.charCodeAt(0))); } catch {}"
            config.userContentController.addUserScript(WKUserScript(source: restore, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        web = WKWebView(frame: .zero, configuration: config)
        web.uiDelegate = self
        web.navigationDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.keyboardDismissMode = .onDrag
        web.isOpaque = false
        let names = sk ? ["Kalkulácia","Materiály","Tlačiarne","Zákazky","Nastavenia"] : ["Estimate","Materials","Printers","Orders","Settings"]
        let icons = ["function","square.3.layers.3d","printer","folder","gearshape"]
        tabs.axis = .horizontal
        tabs.distribution = .fillEqually
        tabs.isLayoutMarginsRelativeArrangement = true
        tabs.directionalLayoutMargins = .init(top: 5, leading: 4, bottom: 3, trailing: 4)
        for (index, name) in names.enumerated() {
            let control = StudioTab()
            control.tag = index
            control.isAccessibilityElement = true
            control.accessibilityLabel = name
            control.layer.cornerRadius = 14
            control.layer.cornerCurve = .continuous
            let icon = UIImageView(image: UIImage(systemName: icons[index]))
            icon.contentMode = .scaleAspectFit
            let title = UILabel()
            title.tag = 100
            title.text = name
            title.textAlignment = .center
            title.font = .systemFont(ofSize: 11, weight: .semibold)
            title.adjustsFontSizeToFitWidth = true
            title.minimumScaleFactor = 0.72
            for child in [icon, title] as [UIView] {
                child.translatesAutoresizingMaskIntoConstraints = false
                child.isUserInteractionEnabled = false
                control.addSubview(child)
            }
            NSLayoutConstraint.activate([
                icon.centerXAnchor.constraint(equalTo: control.centerXAnchor),
                icon.topAnchor.constraint(equalTo: control.topAnchor, constant: 7),
                icon.heightAnchor.constraint(equalToConstant: 22),
                icon.widthAnchor.constraint(equalToConstant: 26),
                title.topAnchor.constraint(equalTo: icon.bottomAnchor, constant: 4),
                title.leadingAnchor.constraint(equalTo: control.leadingAnchor, constant: 2),
                title.trailingAnchor.constraint(equalTo: control.trailingAnchor, constant: -2),
                title.heightAnchor.constraint(equalToConstant: 16),
                title.bottomAnchor.constraint(lessThanOrEqualTo: control.bottomAnchor, constant: -6)
            ])
            control.addAction(UIAction { [weak self] _ in self?.navigate(index) }, for: .touchUpInside)
            tabs.addArrangedSubview(control)
        }
        highlight(0)
        for item in [web!, tabs] as [UIView] {
            item.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(item)
        }
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            tabs.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
            tabs.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            tabs.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
            tabs.heightAnchor.constraint(equalToConstant: 64),
            web.topAnchor.constraint(equalTo: safe.topAnchor),
            web.bottomAnchor.constraint(equalTo: tabs.topAnchor),
            web.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: safe.trailingAnchor)
        ])
        loadStudio()
    }

    private func loadStudio() {
        let root = Bundle.main.bundleURL
        web.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { loadStudio() }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = action.request.url
        decisionHandler(url?.isFileURL == true && url?.lastPathComponent == "index.html" ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        #if targetEnvironment(simulator)
        if ProcessInfo.processInfo.arguments.contains("-checkTabs") {
            checkTabs([1, 2, 3, 4, 4, 0])
            return
        }
        #endif
        if !UserDefaults.standard.bool(forKey: "intro2") { introduction() }
    }

    #if targetEnvironment(simulator)
    private func checkTabs(_ pending: [Int]) {
        guard let index = pending.first else {
            try? Data("OK".utf8).write(to: state.deletingLastPathComponent().appendingPathComponent("tabs.ok"))
            return
        }
        view.layoutIfNeeded()
        guard let control = tabs.arrangedSubviews[index] as? UIControl,
              control.bounds.width >= 44, control.bounds.height >= 44,
              let label = control.viewWithTag(100), control.bounds.contains(label.frame) else { return }
        control.sendActions(for: .touchUpInside)
        DispatchQueue.main.asyncAfter(deadline: .now()+0.5) { [weak self] in
            self?.web.evaluateJavaScript("page") { result, _ in
                guard result as? Int == index, control.accessibilityTraits.contains(.selected) else { return }
                self?.checkTabs(Array(pending.dropFirst()))
            }
        }
    }
    #endif

    private func introduction() {
        let alert = UIAlertController(title: "B3D Print Studio", message: local(
            "1. Skontroluj sadzbu práce, elektrinu a DPH.\n\n2. Vyber tlačiareň a filament. Zadaj gramy a čas na jeden kus.\n\n3. Skontroluj maržu a zdieľaj ponuku. Ukážkové ceny si uprav. Zákazky zostávajú v zariadení.",
            "1. Check labor, energy and VAT rates.\n\n2. Choose a printer and filament. Enter grams and time per unit.\n\n3. Check margin and share a quote. Adjust example rates. Orders stay on this device."), preferredStyle: .alert)
        for (i,title) in [(4,local("Nastaviť sadzby","Set rates")),(0,local("Začať počítať","Start estimate"))] {
            alert.addAction(UIAlertAction(title: title, style: .default) { [weak self] _ in
                UserDefaults.standard.set(true, forKey: "intro2")
                self?.navigate(i)
            })
        }
        present(alert, animated: true)
    }


    private func navigate(_ index: Int) {
        web.endEditing(true)

        web.evaluateJavaScript("openTab(\(index))")
    }

    private func message(_ text: String) {
        let dialog = UIAlertController(title: "B3D", message: text, preferredStyle: .alert)
        dialog.addAction(UIAlertAction(title: "OK", style: .default))
        present(dialog, animated: true)
    }

    func receive(_ key: String, _ body: Any) {
        do {
            switch key {
            case "tab":
                guard let i = body as? Int, (0..<5).contains(i) else { return }
                highlight(i)
            case "welcome": introduction()
            case "privacy":
                message(local("Bez účtu, reklamy, analytiky a sledovania. Výpočty a zálohy sa ukladajú v zariadení a môžu byť súčasťou systémovej zálohy. Pri zdieľaní vyberáš príjemcu ty. JSON obsahuje aj interné ceny. Odinštalovanie vymaže lokálne dáta. Exportované súbory spravuješ samostatne.",
                              "No account, ads, analytics or tracking. Calculations and backups are stored on your device and may be included in system backups. You choose recipients when sharing. JSON includes internal prices. Uninstalling removes local data. Manage exported files separately."))
            case "snapshot":
                guard let value = body as? String else { return }
                try FileManager.default.createDirectory(at: state.deletingLastPathComponent(), withIntermediateDirectories: true)
                try Data(value.utf8).write(to: state, options: [.atomic,.completeFileProtection])
            case "backup":
                guard let value = body as? String else { return }
                try share(Data(value.utf8), "B3D-backup.json")
            case "quote":
                guard let lines = body as? [[String]], lines.allSatisfy({ $0.count == 2 }) else { return }
                try share(quote(lines), "B3D-\(local("Ponuka","Quote")).pdf")
            default: break
            }
        } catch {
            if key == "snapshot" && snapshotError { return }
            snapshotError = key == "snapshot"
            message(local("Súbor sa nepodarilo uložiť. Skontroluj voľné miesto.","Could not save file. Check available storage."))
        }
    }

    private func share(_ data: Data, _ name: String) throws {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let url = dir.appendingPathComponent(name)
        try data.write(to: url, options: [.atomic,.completeFileProtection])
        let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = tabs
        sheet.completionWithItemsHandler = { _,_,_,_ in try? FileManager.default.removeItem(at: dir) }
        present(sheet, animated: true)
    }

    private func quote(_ lines: [[String]]) -> Data {
        let bounds = CGRect(x: 0,y: 0,width: 595,height: 842)
        return UIGraphicsPDFRenderer(bounds: bounds).pdfData { context in
            var y: CGFloat = 0
            var page = 0
            func draw(_ text: String, _ x: CGFloat, _ top: CGFloat, _ width: CGFloat,
                      _ size: CGFloat, _ color: UIColor, right: Bool = false) {
                let style = NSMutableParagraphStyle()
                style.alignment = right ? .right : .left
                style.lineBreakMode = .byCharWrapping
                (text as NSString).draw(in: CGRect(x:x,y:top,width:width,height:90), withAttributes:[
                    .font:UIFont.systemFont(ofSize:size,weight:.medium),.foregroundColor:color,.paragraphStyle:style])
            }
            func start() {
                context.beginPage()
                page += 1
                draw("B3D   /   Print Studio",40,40,300,17,green)
                draw(DateFormatter.localizedString(from:Date(),dateStyle:.medium,timeStyle:.none),320,40,235,13,.darkGray,right:true)
                draw(local("Cenová ponuka","Quotation"),40,86,515,28,.black)
                draw("B3D   •   \(page)",40,792,515,11,.darkGray,right:true)
                y = 150
            }
            start()
            for (i,line) in lines.enumerated() {
                let total = i == lines.count-1
                let h: CGFloat = i >= lines.count-3 ? 46 : 70
                if y+h > 760 || (i == lines.count-3 && y+138 > 760) { start() }
                context.cgContext.setFillColor((total ? green : UIColor(white:0.91, alpha:1)).cgColor)
                context.cgContext.fill(CGRect(x:40,y:y,width:515,height:total ? h : 1))
                let label = line[0].components(separatedBy:.newlines).joined(separator:" ")
                draw(label,50,y+11,300,15,total ? .white : .black)
                draw(line[1],350,y+11,195,15,total ? .white : .black,right:true)
                y += h
            }
        }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let dialog = UIAlertController(title: "B3D", message: message, preferredStyle: .alert)
        dialog.addAction(UIAlertAction(title: local("Zrušiť","Cancel"), style: .cancel) { _ in completionHandler(false) })
        dialog.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        present(dialog, animated: true)
    }
}
UIApplicationMain(CommandLine.argc, CommandLine.unsafeArgv, nil, NSStringFromClass(App.self))

import SwiftUI
import WebKit
import UniformTypeIdentifiers

private let concordURL = URL(string: "https://dvoltty.github.io/concord-ai-by-dima/")!
private let trustedHost = "dvoltty.github.io"

struct ContentView: View {
    @State private var webView = ConcordWebView()
    @State private var canGoBack = false
    @State private var isLoading = true

    var body: some View {
        ZStack(alignment: .top) {
            WebViewContainer(webView: webView, canGoBack: $canGoBack, isLoading: $isLoading)
                .ignoresSafeArea(edges: .bottom)
            if isLoading {
                ProgressView()
                    .tint(Color(red: 0.10, green: 0.45, blue: 0.91))
                    .frame(maxWidth: .infinity)
                    .padding(.top, 8)
            }
        }
        .safeAreaInset(edge: .bottom) {
            HStack {
                Button {
                    if webView.webView.canGoBack { webView.webView.goBack() }
                } label: {
                    Image(systemName: "chevron.left").font(.system(size: 17, weight: .semibold))
                }
                .disabled(!canGoBack)
                Spacer()
                Text("CONCORD AI").font(.system(size: 12, weight: .bold, design: .rounded)).tracking(1.4)
                Spacer()
                Button {
                    webView.webView.reload()
                } label: {
                    Image(systemName: "arrow.clockwise").font(.system(size: 17, weight: .semibold))
                }
            }
            .foregroundStyle(Color(red: 0.05, green: 0.18, blue: 0.31))
            .padding(.horizontal, 24)
            .padding(.vertical, 12)
            .background(.ultraThinMaterial)
        }
        .onAppear { webView.loadIfNeeded() }
    }
}

final class ConcordWebView: ObservableObject {
    let webView: WKWebView
    private var didLoad = false

    init() {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        webView = WKWebView(frame: .zero, configuration: configuration)
        webView.allowsBackForwardNavigationGestures = true
        webView.scrollView.contentInsetAdjustmentBehavior = .automatic
        webView.backgroundColor = UIColor(red: 0.96, green: 0.97, blue: 0.99, alpha: 1)
    }

    func loadIfNeeded() {
        guard !didLoad else { return }
        didLoad = true
        webView.load(URLRequest(url: concordURL, cachePolicy: .useProtocolCachePolicy, timeoutInterval: 30))
    }
}

struct WebViewContainer: UIViewRepresentable {
    @ObservedObject var webView: ConcordWebView
    @Binding var canGoBack: Bool
    @Binding var isLoading: Bool

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    func makeUIView(context: Context) -> WKWebView {
        webView.webView.navigationDelegate = context.coordinator
        webView.webView.uiDelegate = context.coordinator
        return webView.webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate, UIDocumentPickerDelegate {
        private let parent: WebViewContainer
        private var uploadCompletion: (([URL]?) -> Void)?

        init(_ parent: WebViewContainer) { self.parent = parent }

        func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
            DispatchQueue.main.async { self.parent.isLoading = true }
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            DispatchQueue.main.async {
                self.parent.isLoading = false
                self.parent.canGoBack = webView.canGoBack
            }
        }

        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            DispatchQueue.main.async { self.parent.isLoading = false }
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            DispatchQueue.main.async { self.parent.isLoading = false }
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel); return
            }
            if url.scheme == "https" && (url.host == trustedHost || url.host?.hasSuffix(".github.io") == true) {
                decisionHandler(.allow)
            } else if url.scheme == "about" || url.scheme == "blob" || url.scheme == "data" {
                decisionHandler(.allow)
            } else if navigationAction.targetFrame == nil {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
            } else if url.scheme == "https" || url.scheme == "mailto" || url.scheme == "tel" {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
            } else {
                decisionHandler(.cancel)
            }
        }

        // iOS 18+ WebKit file input support. The website remains fully usable on older iOS versions,
        // but file-picker presentation depends on the OS WebKit implementation.
        @available(iOS 18.0, *)
        func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
                     initiatedByFrame frame: WKFrameInfo,
                     completionHandler: @escaping ([URL]?) -> Void) {
            uploadCompletion = completionHandler
            let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.item, .image, .pdf, .plainText],
                                                        asCopy: true)
            picker.allowsMultipleSelection = parameters.allowsMultipleSelection
            picker.delegate = self
            UIApplication.shared.topMostViewController?.present(picker, animated: true)
        }

        func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
            uploadCompletion?(urls)
            uploadCompletion = nil
        }

        func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
            uploadCompletion?(nil)
            uploadCompletion = nil
        }
    }
}

private extension UIApplication {
    var topMostViewController: UIViewController? {
        let scene = connectedScenes.compactMap { $0 as? UIWindowScene }.first
        var top = scene?.windows.first(where: \.isKeyWindow)?.rootViewController
        while let presented = top?.presentedViewController { top = presented }
        return top
    }
}

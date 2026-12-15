import Cocoa
import WebKit

final class Game: NSObject, NSApplicationDelegate, WKNavigationDelegate {
    var window: NSWindow!
    var view: WKWebView!
    func applicationDidFinishLaunching(_ notification: Notification) {
        let menu = NSMenu()
        let app = menu.addItem(withTitle: "Alchemised", action: nil, keyEquivalent: "")
        app.submenu = NSMenu()
        app.submenu?.addItem(withTitle: "Завершить Alchemised", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let screen = menu.addItem(withTitle: "Окно", action: nil, keyEquivalent: "")
        screen.submenu = NSMenu()
        screen.submenu?.addItem(withTitle: "Во весь экран", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f").keyEquivalentModifierMask = [.command,.control]
        NSApp.mainMenu = menu
        let width = min(1200,(NSScreen.main?.visibleFrame.width ?? 1200)*0.88)
        window = NSWindow(contentRect: NSRect(x:0,y:0,width:width,height:width*9/16),styleMask:[.titled,.closable,.miniaturizable,.resizable],backing:.buffered,defer:false)
        window.title = "Alchemised 0.12.2 · Под железным небом"
        window.backgroundColor = .black
        window.contentMinSize = NSSize(width:720,height:405)
        window.contentAspectRatio = NSSize(width:16,height:9)
        window.isReleasedWhenClosed = false
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        view = WKWebView(frame:window.contentLayoutRect, configuration:config)
        if let icon = Bundle.main.url(forResource:"Alchemised",withExtension:"icns") {
            NSApp.applicationIconImage = NSImage(contentsOf:icon)
        }
        view.navigationDelegate = self
        window.contentView = view
        let url = Bundle.main.url(forResource:"game",withExtension:"html")!
        view.loadFileURL(url, allowingReadAccessTo:url.deletingLastPathComponent())
        window.center()
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps:true)
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        window.makeFirstResponder(webView)
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool { true }
}
let game = Game()
NSApplication.shared.setActivationPolicy(.regular)
NSApplication.shared.delegate = game
NSApplication.shared.run()

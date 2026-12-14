// KoaChat Widget Loader
// Customers embed this with: <script src="YOUR_DOMAIN/widget.js" data-org-id="ORG_ID"></script>

(function () {
  console.log("KoaChat widget starting...");

  // Find the script tag that loaded this file
  // document.currentScript can be null in some browsers/contexts
  const scriptTag = document.currentScript || document.querySelector('script[src*="widget.js"]');

  if (!scriptTag) {
    console.error("KoaChat: Could not find script tag");
    return;
  }

  const orgId = scriptTag.getAttribute("data-org-id");
  if (!orgId) {
    console.error("KoaChat: Missing data-org-id attribute on script tag");
    return;
  }

  console.log("KoaChat widget loaded for org:", orgId);

  // 2. Configuration
  const APP_URL = "https://koachat-i5md.vercel.app";
  const IFRAME_URL = APP_URL + "/embed?orgId=" + encodeURIComponent(orgId);

  // 3. Create the floating button
  const button = document.createElement("button");
  button.innerHTML = "💬";
  button.setAttribute("aria-label", "Open chat");
  Object.assign(button.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    background: "#0070f3",
    color: "white",
    border: "none",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    fontSize: "28px",
    cursor: "pointer",
    zIndex: "999999",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "transform 0.2s",
  });
  button.onmouseenter = () => (button.style.transform = "scale(1.05)");
  button.onmouseleave = () => (button.style.transform = "scale(1)");

  // 4. Create the iframe container (hidden by default)
  const container = document.createElement("div");
  Object.assign(container.style, {
    position: "fixed",
    bottom: "100px",
    right: "24px",
    width: "380px",
    height: "600px",
    maxHeight: "calc(100vh - 120px)",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
    zIndex: "999999",
    display: "none",
    background: "white",
  });

  const iframe = document.createElement("iframe");
  Object.assign(iframe.style, {
    width: "100%",
    height: "100%",
    border: "none",
  });
  iframe.src = IFRAME_URL;
  iframe.title = "KoaChat";

  container.appendChild(iframe);

  // 5. Toggle on button click
  let isOpen = false;
  button.onclick = () => {
    isOpen = !isOpen;
    container.style.display = isOpen ? "block" : "none";
    button.innerHTML = isOpen ? "✕" : "💬";
  };

  // 6. Inject into the page
  document.body.appendChild(container);
  document.body.appendChild(button);
  console.log("KoaChat widget injected into page");
})();
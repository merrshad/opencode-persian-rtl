const { Plugin, Style } = require("@opencode/plugin/gui")

const ROOTS = ['[data-component="markdown"]', '[data-slot="user-message-text"]']
const ROOT_SELECTOR = ROOTS.join(",")
const BLOCKS = "p,li,h1,h2,h3,h4,h5,h6,blockquote,dd,dt,th,td,ul,ol"
const ELEMENTS = ROOTS.flatMap((root) => BLOCKS.split(",").map((tag) => root + " " + tag)).join(",")
const MARKDOWN_ROOT = '[data-component="markdown"]'

const CSS = `
/* Force RTL on message text. The app's dir=auto follows the first English
   token, so a Persian paragraph that starts with code or a Latin word ends up
   LTR with its list markers on the wrong side. */
${ROOTS.join(",\n")} {
  direction: rtl !important;
}

${ELEMENTS} {
  direction: rtl !important;
  text-align: right !important;
}

/* Code, commands and paths stay LTR and isolated from the RTL run. */
${ROOTS.flatMap((root) => ["pre", "code", "kbd", "samp"].map((tag) => root + " " + tag)).join(",\n")} {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}
`

// Messages generated while alignRtlParagraphs was enabled carry NBSP padding
// and hard <br> wraps in the stored text. CSS cannot remove characters, so
// strip them when such a message is rendered. Stored text is not modified.
// shortcut: display-only cleanup for legacy padded messages.
function clean(root) {
  if (!root.textContent || root.textContent.indexOf("\u00a0") === -1) return

  if (root.matches?.(MARKDOWN_ROOT)) {
    for (const br of root.querySelectorAll("p br, li br")) br.remove()
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let node
  while ((node = walker.nextNode())) {
    const text = node.nodeValue
    if (!text || text.indexOf("\u00a0") === -1) continue
    node.nodeValue = text.replace(/\u00a0+/g, " ")
  }
}

function cleanRoots(scope) {
  if (!scope || scope.nodeType !== Node.ELEMENT_NODE) return
  if (scope.matches?.(ROOT_SELECTOR)) clean(scope)
  for (const root of scope.querySelectorAll?.(ROOT_SELECTOR) ?? []) clean(root)
}

module.exports = Plugin.define({
  setup(ctx) {
    ctx.add(Style, CSS)
    cleanRoots(document.body)

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "characterData") {
          const root = record.target.parentElement?.closest(ROOT_SELECTOR)
          if (root) clean(root)
          continue
        }
        for (const node of record.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) cleanRoots(node)
        }
      }
    })
    observer.observe(document.body, { childList: true, subtree: true, characterData: true })

    return () => observer.disconnect()
  },
})

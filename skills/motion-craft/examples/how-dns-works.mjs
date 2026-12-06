// A how-it-works diagram: the question "where is example.com?" travels from the browser to a resolver and down the chain of
// name servers, and the answer comes back. One `flow` element: nodes, edges that draw themselves when they are first used,
// packets tied to the sentences, and the node being talked about highlighted.
//   node scripts/motion.mjs examples/how-dns-works.mjs --preview
export const theme = "calm";
export const narration = { text: "When you type example dot com, your browser asks a resolver for the address. The resolver does not know it yet, so it asks a root server. The root points it to the servers for dot com. The dot com server points it to the domain's own name server. That server knows the answer. The resolver passes it back to the browser, and keeps a copy for next time." };
export function build(T, kit) {
  const { W, C } = kit, [t1, t2, t3, t4, t5, t6] = ["When you type", "The resolver does", "The root points", "The dot com", "That server", "The resolver passes"].map((s) => T(s)), end = 1e9;
  const ip = "93.184.215.14";
  return {
    scene: [
      { type: "text", text: "How DNS finds an address", x: W / 2, y: 56, size: 34, weight: 800, anchor: "middle", show: [0, end], in: "rise" },
      { type: "flow", show: [0, end], size: 22, at: 0.4, step: 0.12,
        nodes: [
          { id: "browser", label: "Browser", sub: "example.com", icon: "browser", x: 150, y: 380 },
          { id: "resolver", label: "Resolver", sub: [[0, "cache: empty"], [t6 + 1.2, `cache: ${ip}`]], icon: "magnifying-glass", x: 540, y: 380 },
          { id: "root", label: "Root server", sub: "knows .com", icon: "tree-structure", x: 1020, y: 190, at: t2 },
          { id: "tld", label: ".com server", sub: "knows example.com", icon: "folders", x: 1020, y: 400, at: t3 },
          { id: "auth", label: "Name server", sub: "example.com", icon: "seal-check", x: 1020, y: 610, at: t4 },
        ],
        edges: [
          { from: "browser", to: "resolver", curve: -0.12, at: t1 + 1.2, packets: [{ at: t1 + 1.6, label: "example.com?" }] },
          { from: "resolver", to: "browser", curve: -0.12, at: t6 + 0.2, packets: [{ at: t6 + 0.6, label: ip }] },
          { from: "resolver", to: "root", curve: 0.1, at: t2 + 1.2, packets: [{ at: t2 + 1.5, label: "?" }] },
          { from: "root", to: "resolver", curve: 0.1, at: t3 + 0.1, dashed: true, packets: [{ at: t3 + 0.4, label: "ask .com" }] },
          { from: "resolver", to: "tld", curve: 0.08, at: t3 + 1.4, packets: [{ at: t3 + 1.7, label: "?" }] },
          { from: "tld", to: "resolver", curve: 0.08, at: t4 + 0.1, dashed: true, packets: [{ at: t4 + 0.4, label: "ask ns1" }] },
          { from: "resolver", to: "auth", curve: 0.1, at: t4 + 1.6, packets: [{ at: t4 + 1.9, label: "?" }] },
          { from: "auth", to: "resolver", curve: 0.1, at: t5 + 0.3, dashed: true, packets: [{ at: t5 + 0.7, label: ip, color: C.red }] },
        ],
        active: [[0, ""], [t1 + 0.3, "browser"], [t2, "resolver"], [t2 + 1.5, "root"], [t3 + 1.5, "tld"], [t4 + 1.8, "auth"], [t6, "resolver"], [t6 + 1.4, "browser"]] },
    ],
  };
}

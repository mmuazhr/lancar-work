/* LancarDecision: who clears tables, or whether to wait. A small decision tree fitted to simulated
   what-if mornings (web/tests/train-decision.js writes web/data/decision-tree.json). The tree is
   read with the counts LancarRules hands over and answers "wait", "floater", "till" or "bar".
   No DOM. */
window.LancarDecision = (function () {
  "use strict";

  var ROLES = ["floater", "till", "bar"];

  // The leaf for these counts.
  function leaf(node, seen) {
    while (node.split) node = seen[node.split] <= node.at ? node.low : node.high;
    return node;
  }

  // tree leaf: { n, gain: { floater, till, bar } }: minutes of customer waiting saved, on average over
  // the what-if mornings that reached this leaf, by sending that person instead of waiting. Only
  // gains the training kept are listed. The largest gain on offer wins; none on offer means wait.
  function fromTree(tree) {
    return function (seen, options) {
      var g = leaf(tree.root, seen).gain || {}, best = "wait", bestGain = 0;
      for (var i = 0; i < ROLES.length; i++) {
        var r = ROLES[i];
        if (options.indexOf(r) >= 0 && g[r] > bestGain) { best = r; bestGain = g[r]; }
      }
      return best;
    };
  }

  // The hand-written thresholds as a decision, for comparing the tree against: act at 3 dirty tables
  // with 1 clean table left or someone standing; the till person goes while 4 or fewer queue.
  function hand(seen, options) {
    if (!(seen.dirty >= 3 && (seen.standing >= 1 || seen.free_all <= 1))) return "wait";
    var order = seen.queue <= 4 ? (seen.drinks < 3 ? ["floater", "till", "bar"] : ["till", "floater", "bar"]) : ["floater", "bar"];
    for (var i = 0; i < order.length; i++) if (options.indexOf(order[i]) >= 0) return order[i];
    return "wait";
  }

  var LABEL = {
    queue: "people queueing", drinks: "drinks the bar owes", pickup: "people at pick-up", standing: "people standing with no seat",
    dirty: "dirty tables in the zone", free: "clean tables in the zone", dirty_all: "dirty tables in the shop", free_all: "clean tables in the shop",
    seated: "people seated", joined5: "joined the queue in 5 minutes", pickup5: "reached pick-up in 5 minutes",
    queue_slope: "queue change per minute", free_slope: "clean tables change per minute", short5: "tables short in 5 minutes",
    floater: "floater free", till: "till person can go", bar: "a barista can go"
  };
  var WHO = { floater: "the floater", till: "the till person", bar: "a barista" };

  // The tree as lines a person can read: [{ when: ["3 or fewer people queueing", ...], then: "the till person, else a barista", n }]
  function describe(tree) {
    var out = [];
    (function walk(node, when) {
      if (!node.split) {
        var g = node.gain || {}, order = ROLES.filter(function (r) { return g[r] > 0; }).sort(function (a, b) { return g[b] - g[a]; });
        out.push({ when: when, then: order.length ? order.map(function (r) { return WHO[r]; }).join(", else ") : "wait", n: node.n });
        return;
      }
      var name = LABEL[node.split] || node.split, at = Math.round(node.at * 10) / 10, whole = Math.floor(node.at);
      var flag = node.split === "floater" || node.split === "till" || node.split === "bar";
      walk(node.low, when.concat([flag ? "no " + name : (node.at === whole + 0.5 ? whole + " or fewer " : "at most " + at + " ") + name]));
      walk(node.high, when.concat([flag ? name : (node.at === whole + 0.5 ? (whole + 1) + " or more " : "more than " + at + " ") + name]));
    })(tree.root, []);
    return out;
  }

  return { fromTree: fromTree, hand: hand, describe: describe, leaf: leaf, ROLES: ROLES };
})();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("BFHL API Running");
});

app.post("/bfhl", (req, res) => {
  const { data } = req.body;

  let validEdges = [];
  let invalidEntries = [];
  let duplicateEdges = [];

  const seenEdges = new Set();

  data.forEach((entry) => {
    const trimmed = entry.trim();
    const regex = /^[A-Z]->[A-Z]$/;

    if (!regex.test(trimmed) || trimmed[0] === trimmed[3]) {
      invalidEntries.push(entry);
      return;
    }

    if (seenEdges.has(trimmed)) {
      if (!duplicateEdges.includes(trimmed)) {
        duplicateEdges.push(trimmed);
      }
      return;
    }

    seenEdges.add(trimmed);
    validEdges.push(trimmed);
  });

  const graph = {};
  const children = new Set();

  validEdges.forEach((edge) => {
    const [parent, child] = edge.split("->");

    if (!graph[parent]) graph[parent] = {};
    graph[parent][child] = {};

    children.add(child);
  });

  const roots = Object.keys(graph).filter((node) => !children.has(node));

  const hierarchies = [];

  roots.forEach((root) => {
    hierarchies.push({
      root: root,
      tree: { [root]: graph[root] },
      depth: 2
    });
  });

  res.json({
    user_id: "rahulc_29032005",
    email_id: "rc9949@srmist.edu.in",
    college_roll_number: "RA2311003020808",
    hierarchies: hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: hierarchies.length,
      total_cycles: 0,
      largest_tree_root: roots[0] || null
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
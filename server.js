import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());

const FILE = "./votes.json";

// init file
if (!fs.existsSync(FILE)) {
    fs.writeFileSync(FILE, JSON.stringify({
        friends: 0,
        clans: 0,
        ranked: 0,
        replays: 0
    }));
}

// helper
function readVotes() {
    return JSON.parse(fs.readFileSync(FILE));
}

function saveVotes(data) {
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// get votes
app.get("/votes", (req, res) => {
    res.json(readVotes());
});

// vote
app.post("/vote", (req, res) => {
    const { option } = req.body;

    console.log(`[VOTE] option=${option} ip=${req.ip}`);

    const votes = readVotes();

    if (!votes[option] && votes[option] !== 0) {
        console.log("[VOTE ERROR] invalid option:", option);
        return res.status(400).json({ error: "invalid option" });
    }

    votes[option] += 1;
    saveVotes(votes);

    console.log("[VOTE SUCCESS]", votes);

    res.json(votes);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Server running on port", PORT);
});
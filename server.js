import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";

const app = express();
app.use(cors());
app.use(express.json());

// =====================
// SUPABASE INIT
// =====================
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

// =====================
// GET VOTES
// =====================
app.get("/votes", async (req, res) => {
    const { data, error } = await supabase
        .from("votes")
        .select("*");

    if (error) {
        console.error(error);
        return res.status(500).json({ error: "DB error" });
    }

    const result = {
        friends: 0,
        clans: 0,
        ranked: 0,
        replays: 0
    };

    data.forEach(row => {
        result[row.id] = row.count;
    });

    res.json(result);
});

// =====================
// POST VOTE
// =====================
app.post("/vote", async (req, res) => {
    const { option } = req.body;

    if (!option) {
        return res.status(400).json({ error: "missing option" });
    }

    console.log(`[VOTE] option=${option} ip=${req.ip}`);

    // aktuellen Wert holen
    const { data, error } = await supabase
        .from("votes")
        .select("count")
        .eq("id", option)
        .single();

    if (error) {
        console.error(error);
        return res.status(500).json({ error: "DB read error" });
    }

    const newCount = data.count + 1;

    // update
    const { error: updateError } = await supabase
        .from("votes")
        .update({ count: newCount })
        .eq("id", option);

    if (updateError) {
        console.error(updateError);
        return res.status(500).json({ error: "DB update error" });
    }

    console.log("[VOTE SUCCESS]", option, newCount);

    res.json({ option, count: newCount });
});

// =====================
// SERVER START
// =====================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Server running on port", PORT);
});
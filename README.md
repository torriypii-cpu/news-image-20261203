[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/torriypii-cpu/news-image-20261203/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/torriypii-cpu/news-image-20261203/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

# Thursday 3 December 2026 — the day in one picture

Entry for the make.fun competition **news-image-20261203**,
"Sum up 3 December's world news in one image"
(https://make.fun/c/news-image-20261203).

`entry.png` (1024×1024) is a newspaper front page for the day,
with a picture and a short caption for each of the six stories
below, plus an "Also today" strip of four more headlines. Every
story was checked against news reports dated 3 December 2026.

| # | Story |
|---|-------|
| 1 | Germany's President Steinmeier begins a state visit to the UK — the first by a German head of state in 27 years |
| 2 | Kim Jong Un ends his historic state visit to China and heads home after talks with Xi Jinping |
| 3 | Lebanon and Israel hold their first civilian-level direct talks in decades, in Naqoura |
| 4 | A winter storm floods 20,000 tents of displaced families in Gaza; hospitals swamped |
| 5 | California: Governor Newsom declares a state of emergency after a deadly storm floods Los Angeles |
| 6 | New Jersey: a man kills two children and a police officer in an overnight rampage before officers shoot him dead |

## Running it

The only program is `main.ts`, plain Node 22 with no dependencies
and no network. It checks that `entry.png` beside it is a genuine
PNG inside the size limits, writes an exact copy to the directory
`MAKEFUN_OUTPUT_DIR` names (`/output` by default), and confirms
the copy's hash matches the original before it prints the result.

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.

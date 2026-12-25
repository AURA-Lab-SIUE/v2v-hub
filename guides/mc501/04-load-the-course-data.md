# Load the Course Data with Write R Code

Write the commented code that loads the tidyverse, the course package, and the Twitch data, then run it.

Prefer to watch first? The wrangling part of this walkthrough video shows these steps: [Load and wrangle the course data](https://siue.yuja.com/V/Video?v=17490319&a=95173025). The same video has a part on reliability, and that part shows an older menu. To compare your two rounds of coding, follow [Guide 07: Check Your Reliability in R](07-reliability-grid.md) instead.

## Steps

1. Open the file you are working in. For the Data Wrangling assignment that is `11-wrangling-data.qmd` in the top folder of your workspace ([Put a Worksheet in Your Workspace](14-put-a-worksheet-in-your-workspace.md) shows how to get it there): click it in the Explorer on the left. Put the cursor on an empty line near the top. (With no file open, the code goes to `steps.R` in your course folder.)
2. Open the Command Palette: **View**, then **Command Palette...** (or **Ctrl+Shift+P**; **Cmd+Shift+P** on a Mac).
3. Type `AURA: Open an R terminal` and press **Enter**. Wait for the R prompt `>` at the bottom. (Skip this step if a terminal named **R** or **R Interactive** is already open there.)
4. Open the Command Palette again, type `AURA: Write R code`, and press **Enter**.
5. Under **R2 Data**, select **Load the course Twitch corpus**.
6. A message at the bottom right asks **Run it now?**. Select **Run it**. If the message is gone, select the new lines, right-click them (on a Mac, Control-click or click with two fingers), and select **Run the selected lines in R**.

## What you should see

![](img/write-r-code-load.png){fig-alt="VS Code editor showing a script named wrangle.R with a commented block the R Companion inserted: library(tidyverse), library(v2v), chat <- twitch_chat(), streams <- twitch_streams(), glimpse(chat), and glimpse(streams)."}

The terminal lists the columns of `chat` (35,267 rows) and `streams` (32,276 rows). Scroll up in the terminal if the counts have already passed.

## If it does not work

If pressing **Run Cell** (the words just above a code cell, on the left) opens a box titled **Run R code**, press **Esc**. No R is open yet. Do not pick **New R Interactive window** or **Create R terminal**. Instead, open the Command Palette, type `AURA: Open an R terminal`, and press **Enter**. Wait for the `>` at the bottom. Then press **Run Cell** on the first cell in the file, and on each cell after it, because a new R has none of your tables.

If your code lands in a terminal named **powershell** (**zsh** on a Mac), it did not run in R, and your R Companion is older than 0.7.7. Select the Extensions icon in the bar at the far left of VS Code, select **AURA Lab R Companion**, and select **Update**. Then run your code again.

If the terminal prints a message that starts with `vscode-R could not prepare optional jdv`, or lines that end with `was built under R version` and a number, nothing is wrong. Your code still ran.

If the terminal says `there is no package called 'v2v'`, run **AURA: Check my setup**, select **Install what is missing**, then run the block again: select it, right-click it (on a Mac, Control-click or click with two fingers), and select **Run the selected lines in R**.

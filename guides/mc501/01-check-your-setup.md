# Check Your Setup

Confirm that R, VS Code, and every package this course needs are ready, and install anything missing.

Prefer to watch first? The walkthrough video [Setup](https://siue.yuja.com/V/Video?v=17489654&a=114591092) shows these steps.

## Steps

1. Open VS Code. (Not on your computer yet? Start with [Install R](../../resources/install-r.qmd) and [Install VS Code](../../resources/install-vscode.qmd).) If a welcome window covers the screen, select **Continue without Signing In**, then **Get Started**.
2. Install the R Companion, the add-on this course uses in VS Code. Select the Extensions icon (four small squares) in the bar at the far left. In the search box, type `AURA Lab R Companion`. Select it in the list, then select **Install**. If VS Code asks whether you trust the publishers, select **Trust Publishers & Install**. (It is also on the [Marketplace page](https://marketplace.visualstudio.com/items?itemName=aura-lab-siue.r-companion).)
3. Open the Command Palette: **View**, then **Command Palette...** (or **Ctrl+Shift+P**; **Cmd+Shift+P** on a Mac).
4. Type `AURA: Pick my course` and press **Enter**. Select **MC 501 Research Methods (graduate)**.
5. Open the Command Palette again, type `AURA: Check my setup`, and press **Enter**.
6. If the list shows **Install what is missing**, select it. The Output panel at the bottom shows R installing the packages. It is done when the **AURA: Installing** notice at the bottom right goes away.
7. Run **AURA: Check my setup** again. If the list shows **Show the Quarto extension**, select it. On the page that opens, select **Install**, then **Trust Publisher & Install**.
8. Run **AURA: Check my setup** one more time. It worked if the list's title ends with **everything is installed**.

## What you should see

![](img/check-setup.png){fig-alt="The list that opens at the top of VS Code after Check my setup. Its title reads MC 501 Research Methods (graduate): everything is installed. Under the actions Copy this report, Make a help report, and Show the full report, every row says OK: R 4.6.1, the required R packages tidyverse, janitor, likert, rmarkdown, languageserver, httpgd, remotes, v2v, effectsize, lm.beta, and pwr, then quarto and renv under Recommended R packages, the programs Quarto and Git, and the Quarto and R extensions for VS Code."}

A list opens at the top of VS Code. Its title reads **MC 501 Research Methods (graduate): everything is installed**, and every required package says **OK**. Your version numbers may be newer, and your list may have more rows. If it also offers **Install the recommended packages too**, select it, then run **AURA: Check my setup** again. One of those packages, `quarto`, is the one you need to publish your White Paper. Press **Esc** to close the list; the same report stays in the Output panel.

## On a Mac

- **XQuartz** is the one extra program a Mac may need. Only `View()` uses it: without it, `View(data)` stops with **X11 library is missing: install XQuartz from www.xquartz.org**. Install it from [xquartz.org](https://www.xquartz.org), log out of your Mac and back in, then open VS Code again. Until then, `glimpse(data)` shows every column.
- **Git needs Apple's Command Line Tools.** If a window asks to install the command line developer tools when you commit or clone, select **Install**. Or open **Terminal** and run `xcode-select --install`.
- Check my setup in R Companion 0.7.1 and newer checks both: a missing XQuartz shows as a warning, and missing Command Line Tools show on the **Git** row.

## If it does not work

::: {.callout-important}
## When VS Code asks to install "sess", click Install

**Install what is missing** also installs sess, so you may never see this notice. If it does appear, it is in the bottom-right corner when R opens: **vscode-R needs bundled sess to attach the session watcher.** Click **Install bundled sess** and wait about a minute. You must say yes: if you click **Not now** or **Don't ask again**, R will not connect to VS Code, and the bottom bar keeps saying **R: (not attached)**.

**Missed it?** Click the bell icon in the bottom-right corner of VS Code to find the notice again. If it is not there and you have the AURA Lab R Companion, run **AURA: Fix R (not attached)** from the Command Palette: it closes your R terminals, installs sess and the packages it needs, and opens a new R terminal. Without the R Companion, close VS Code, open R itself (from the Start menu on Windows, or Applications on a Mac), and run these three lines one at a time:

```r
install.packages(c("processx", "later", "jsonlite", "rstudioapi"), repos = "https://cloud.r-project.org")
p <- tail(Sys.glob(file.path(Sys.getenv(if (.Platform$OS.type == "windows") "USERPROFILE" else "HOME"), ".vscode", "extensions", "reditorsupport.r-3*", "dist", "resources", "sess")), 1)
install.packages(p, repos = NULL, type = "source")
```

Then open VS Code again and start R. The bottom bar should show your R version.
:::

**The list closes before you can pick anything.** A page named **Get Started** may be open in VS Code. Close it with the **×** on its tab, then run the command again.

**A red message starts with "R Language Server client".** It can show up before the packages are installed. Close it and go on with the steps.

If the list says R was not found, close VS Code completely, open it again, and run **AURA: Check my setup** once more. A new VS Code window picks up an R you installed after it opened.

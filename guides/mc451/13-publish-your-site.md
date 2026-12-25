# Publish Your Site

Render your project and put it live on GitHub Pages, after four checks that catch the common failures.

## Steps

1. Commit and push every change first (guide 12).
2. Keep your workspace open (the folder with `README.md` at its top).
3. Open an R terminal: run **AURA: Open an R terminal** from the Command Palette.
4. Type this line in the R terminal and press **Enter**. The name inside the quotes is your White Paper folder, the one that holds `_quarto.yml`.

    ```r
    v2v::deploy_portfolio("white-paper")
    ```

    ![](img/deploy-portfolio-typed.png){fig-alt="The R terminal in VS Code. Under R's start-up text, the line [sess] Connected to VS Code shows that R is attached, and v2v::deploy_portfolio(&quot;white-paper&quot;) is typed after the prompt, ready to run."}

5. Read the **Pre-flight checks**. Each line starts with a check mark when it passes.
6. Wait while it builds your pages. This can take a minute or more, and red text is normal. When it asks **Publish to GitHub Pages? [y/N]**, type `y` and press **Enter**. Any other answer stops without publishing.
7. When it finishes, it prints that the portfolio is live on GitHub Pages. Open that address in a browser.

To read what the command does before you run it, put your cursor on `deploy_portfolio` in a script and run **R: Open help for selection** from the Command Palette. The help page opens beside your script.

![](img/deploy-portfolio-help.png){fig-alt="The R Help page for deploy_portfolio in the v2v package, titled Deploy a student portfolio to GitHub Pages. The Description says it checks that the renv library is in sync, that there are no uncommitted changes, and that a _quarto.yml file exists, then renders and publishes the project. Usage reads deploy_portfolio(path = &quot;.&quot;, render = TRUE, ask = interactive())."}

## What you should see

```
── Pre-flight checks ──
ℹ No renv.lock found - skipping renv check
✔ no uncommitted changes
✔ _quarto.yml found in '…\white-paper'
✔ quarto R package installed
──────────────────────
ℹ Rendering 8 pages
…
✔ Rendering 8 pages
Publish to GitHub Pages? [y/N] y
✔ Publishing to GitHub Pages
ℹ Published to https://your-username.github.io/your-repository/
✔ Portfolio live on GitHub Pages.
```

The first line is normal: the White Paper template has no `renv.lock` file, so the renv check is skipped. A project with one shows **renv library in sync** there instead. The **Published to** line gives your site's address.

## If it does not work

**The Command Palette lists no `AURA` commands.** VS Code does not trust the folder yet. Do step 4 of [guide 02](02-open-your-course-workspace.md#steps), then try again.

**`the quarto R package is not installed`.** Type this line in the R terminal, press **Enter**, and wait for the `>` to come back. Then run the publish line again.

```r
install.packages("quarto", repos = "https://cloud.r-project.org")
```

**`uncommitted changes detected`, and the file it lists is `.gitignore`.** You did nothing wrong: building your pages adds a line to that file. Commit it like any other change (guide 12), then run the publish line again.

If a check fails, fix that one thing and run the command again. **`_quarto.yml not found`** means the name in the quotes is a different folder: type `white-paper`. **`The system cannot find the file specified`** (on a Mac, **`No such file or directory`**), with no checks above it, means R did not find the folder: check the spelling, and check in the Explorer that `white-paper` sits in your workspace's top folder, next to `README.md`. **no uncommitted changes** failing means you have work to commit and push (guide 12).

# Commit and Push with Git

Save a snapshot of your work and send it to your repository on GitHub.

Prefer to watch first? The walkthrough video [Commit and Push with Git](https://siue.yuja.com/V/Video?v=17649364&a=23728097) shows these steps.

## Steps

1. Open **Source Control**: in the menu bar at the top, select **View**, then **Source Control**. (It is also the icon of three small circles joined by lines in the column of icons on VS Code's left edge. Keyboard: **Ctrl+Shift+G**, with **Control** on a Mac too, not **Cmd**.)
2. Under **Changes**, read the list of files you changed. If one of them must stay private, or came with terms that bar sharing it, right-click it now and select **Add to .gitignore**. Git then leaves that file on your computer only. This works only before the first time you commit the file.

    ![](img/source-control-changes.png){fig-alt="The Source Control view. Under Changes are two files: README.md in 03_Project, marked M for modified, and pilot-codes.csv in data, marked U for new. Above them are an empty Message box and the blue Commit button."}

3. Type a short message in the **Message** box that says what you did, for example `Add pilot codes`.

    ![](img/commit-message.png){fig-alt="The Source Control view with Add pilot codes typed in the Message box, above the Commit button."}

4. Select **Commit**. If VS Code asks whether to stage all your changes, select **Yes**.

    ![](img/stage-all-prompt.png){fig-alt="A VS Code message: There are no staged changes to commit. Would you like to stage all your changes and commit them directly? The buttons are Yes, Always, Never, and Cancel."}

5. Select **Sync Changes** to push the commit to GitHub. If VS Code says the action will pull and push commits, select **OK**.

    ![](img/sync-changes.png){fig-alt="The Source Control view after the commit. The Changes list is empty and the blue button now reads Sync Changes with 1 and an up arrow."}

    ![](img/sync-confirm.png){fig-alt="A VS Code message: This action will pull and push commits from and to origin/main. The buttons are OK, OK, Don't Show Again, and Cancel."}

6. Open your repository on GitHub and check that the new commit is listed.

## What you should see

![](img/commit-pushed.png){fig-alt="The Source Control view after the push. The Message box is empty, the Sync Changes button is gone, and in its place is the Commit button, grayed out because there is nothing left to commit."}

The **Changes** list empties after you commit, and **Sync Changes** goes away once the push finishes.

## If it does not work

**A page named `COMMIT_EDITMSG` opens.** The **Message** box was empty when you selected **Commit**. Close that page, and select **Don't Save** if VS Code asks. Then type your message in the **Message** box and select **Commit** again.

**A box says `Make sure you configure your "user.name" and "user.email" in git.`** Git does not know who you are yet. Select **Cancel**. Run these two lines in the terminal with your own name and email, then select **Commit** again:

```
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

Type them in the terminal: in the menu bar at the top, select **View**, then **Terminal**. If the panel's last line is only `>`, that is R. Click the **+** at the top right of the panel first. Use an email address attached to your GitHub account, as the [Git setup step in the workspace guide](../../resources/workspace-setup.html#before-your-first-commit-tell-git-who-you-are) explains.

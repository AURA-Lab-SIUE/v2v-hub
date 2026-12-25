# Open Your Course Workspace

Open your own copy of the course workspace, the folder that holds your journal, codebook, data, and drafts.

## Steps

1. Open the Command Palette: **View**, then **Command Palette...** (or **Ctrl+Shift+P**; **Cmd+Shift+P** on a Mac).
2. Type `AURA: Open my course workspace` and press **Enter**.

    ![](img/workspace-quick-pick.png){fig-alt="The list titled Open your MC 501 Research Methods (graduate) workspace, with four choices: Open a course folder already on this computer, Clone your copy from GitHub, Make your copy on GitHub first, and Read the guide."}

3. Pick one line from the list:
    - **Open a course folder already on this computer** if you cloned your copy before. Choose the folder, then **Select folder**.
    - **Clone your copy from GitHub** if this computer does not have it yet. Copy your repository's address: on your copy's GitHub page, select the green **Code** button and copy the HTTPS address. Paste it into the box at the top and press **Enter**. Choose the folder to keep it in and select **Select as Repository Destination**. When VS Code asks **Would you like to open the repository?**, select **Open**. On a Mac, pick a folder inside your home folder (the one with your name, in Finder under **Go**, then **Home**), not **Desktop**, **Documents**, or **iCloud Drive**: when iCloud syncs those, it can move files out from under Git.
    - **Make your copy on GitHub first** if you have no copy yet. It opens the template page, where you select **Use this template**, then **Create a new repository**. [Getting Started, Step 1](../../setup.qmd#step-1-create-your-workspace-from-the-template) shows the rest. Then come back here and pick **Clone your copy from GitHub**.

    ![](img/open-folder-dialog.png){fig-alt="The Open Folder window inside the workspace folder, listing 00_Inbox, 01_Journal, 02_Literature, 03_Project, and 04_Resources. The Folder box reads v2v-workspace, beside the Select folder button."}

4. If a bar at the top says **Restricted Mode**, select **Manage**, then **Trust**. Then close the trust page with the **×** at its top right. Do not select **Don't Trust**, the blue button that is left. Until you trust the folder, R does not run, and the R Companion's icon and its AURA commands are missing.

    ![](img/restricted-mode-bar.png){fig-alt="The bar across the top of VS Code reads: Restricted Mode is intended for safe code browsing. Trust this folder to enable all features. It ends with the links Manage and Learn More. Below it, the Explorer lists the workspace folders."}

    ![](img/workspace-trust.png){fig-alt="The Workspace Trust page that Manage opens. Under In a Trusted Folder is the blue Trust button; beside it, In Restricted Mode lists the features that stay off. The × that closes the page is at the top right."}

## What you should see

The Explorer on the left lists your workspace folders: `00_Inbox`, `01_Journal`, `02_Literature`, `03_Project`, `04_Resources`, and `data`. You will see a few others too, such as `.vscode` and `_templates`. An older copy may have no `data` folder yet. [Guide 08, Before you start](08-wrangling.md#before-you-start-put-both-files-in-your-data-folder) shows how to make it.

## If it does not work

If the Explorer shows a different folder, use **File**, then **Open Recent**, and pick your workspace from the list.

**You selected Cancel when VS Code asked to open the repository.** Your copy is on the computer, but it is not in the **Open Recent** list yet. Do steps 1 and 2 again, pick **Open a course folder already on this computer**, and choose the folder.

**You type `AURA` in the Command Palette and no AURA commands show.** Look for a blue **Restricted Mode** button at the bottom left of VS Code. If it is there, select it, then select **Trust**, and close the page with its **×**. If it is not there, install the R Companion with [guide 01](01-check-your-setup.md).

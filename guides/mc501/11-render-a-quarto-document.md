# Render a Quarto Document

Turn your `.qmd` file into a finished page in which every number and chart comes from your code.

Prefer to watch first? The walkthrough video [Render a Quarto Document](https://siue.yuja.com/V/Video?v=17649358&a=85867670) shows these steps.

## Steps

1. Open your `.qmd` file in the editor.
2. Save it: in the menu bar at the top, select **File**, then **Save**.
3. Open the Command Palette: **View**, then **Command Palette...** (or **Ctrl+Shift+P**; **Cmd+Shift+P** on a Mac).
4. Type `Quarto: Preview` and press **Enter** (**Return** on a Mac). (Keyboard: **Ctrl+Shift+K**, or **Cmd+Shift+K** on a Mac.)

    ![](img/quarto-preview-palette.png){fig-alt="The Command Palette with Quarto: Preview typed. The first line, Quarto: Preview, is highlighted and shows its shortcut Ctrl+Shift+K."}

5. Wait for the Terminal panel to finish. The rendered page opens in a panel beside your file.

    ![](img/quarto-preview.png){fig-alt="VS Code with pilot-summary.qmd open on the left and a Quarto Preview panel on the right showing the rendered page: the title Pilot summary, the code, a table counting messages by tone, and the top of a bar chart. The file sits in the workspace's top folder. The Terminal panel below shows the render finishing."}

6. After each change, save the file again, then run **Quarto: Preview** again from the Command Palette, as in steps 3 and 4. Saving alone does not refresh the preview.
7. To build the final file, first close the **Quarto Preview** tab. Then run **Quarto: Render Document** from the Command Palette. If a list of formats opens, select **Render HTML**.

    ![](img/quarto-render-palette.png){fig-alt="The Command Palette with Quarto: Render Document typed and highlighted as the first line."}

## What you should see

![](img/quarto-output-created.png){fig-alt="The Terminal panel after a preview. It reads Output created: pilot-summary.html, then Watching files for changes and the local address the preview uses."}

The Terminal panel ends with `Output created:` followed by the file name, and the rendered page shows your text, tables, and charts.

## If it does not work

If the render stops at a chunk, the error is not the last thing in the Terminal panel. Scroll up to the line that starts with `Error`: the lines under it say what went wrong. Below them, a line that starts with `Quitting from` names your file, the line numbers, and the chunk. Run that chunk on its own to see the R error, then use guide 03.

**The render stops with `does not exist in current working directory`.** Your worksheet may be inside one of the folders in your course workspace, the folder you have open in VS Code. It has to be outside all of them. These steps check, and move it if needed. (They are for a worksheet. Leave the files in your White Paper folder where they are.)

1. Look at the Explorer, the list of files and folders on the left side of VS Code. (If you do not see the word **EXPLORER** at the top of it, select **View** in the menu bar, then **Explorer**. The menu bar is at the top of the VS Code window on Windows, and at the top of the screen on a Mac.) Under the word **EXPLORER** at the top of this list, a line in capital letters shows the name of your course workspace. Do not click that line. Below it, each folder has a small arrow in front of its name. The arrow points right, like `>`, when the folder is closed, and points down, like `v`, when it is open. Click the name of every folder whose arrow points down, so that every arrow points right. Every folder is now closed, and the list is short.
2. Look for your worksheet's name in the short list. It is the same name as on the tab above the page you are typing in. If you see it there, the worksheet is already in the right place, and this entry does not apply: email your instructor a picture of the whole VS Code window, with the list on the left and the line that starts with `Error` both showing (a photo taken with your phone is fine). If you do not see it, it is inside one of the closed folders: go on to step 3.
3. Open the folders one at a time, starting from the top of the short list. Click a folder's name once to open it, and read the names that show below it. If your worksheet's name is not there, click the folder's name again to close it, and try the next folder the same way. A folder inside a folder opens the same way: try those before you close the outer one. Stop when you see your worksheet's name. If you have tried every folder and have not seen it, email your instructor a picture of the whole VS Code window.
4. Drag the worksheet's name onto the empty space below the last line of the list and let go. If a box asks whether to move it, select **Move**. You should see the worksheet's name leave the folder it was in.
5. Close every folder again, as in step 1. You should now see the worksheet's name in the short list, and a line reading `data`. If either one is missing, email your instructor a picture of the whole VS Code window.
6. Click the worksheet's name once, so that it is the page in front of you, then render again with steps 3 and 4 under the heading **Steps** at the top of this guide. **It worked if** a line that begins `Output created:` prints near the bottom of the Terminal panel, the panel along the bottom of VS Code. If the error prints again, scroll up to the line that starts with `Error` and email your instructor a picture of the whole VS Code window, with that line showing.

Why moving it works: when you render, R begins in the folder that holds the worksheet, so `data/` in your lines leads to a folder named `data` inside that folder, and there is none. Once the worksheet is outside every folder, it sits next to `data`, and `data/` leads to the right place. When you highlight lines and run them with a right-click, R begins in your course workspace wherever the worksheet is, so the same lines can work that way and still stop a render.

If pressing **Run Cell** (the words just above a code cell, on the left) opens a box titled **Run R code**, press **Esc**. No R is open yet. Do not pick **New R Interactive window** or **Create R terminal**. Instead, open the Command Palette, type `AURA: Open an R terminal`, and press **Enter**. Wait for the `>` at the bottom. Then press **Run Cell** on the first cell in the file, and on each cell after it, because a new R has none of your tables.

If your code lands in a terminal named **powershell** (**zsh** on a Mac), it did not run in R, and your R Companion is older than 0.7.7. Select the Extensions icon in the bar at the far left of VS Code, select **AURA Lab R Companion**, and select **Update**. Then press **Run Cell** again.

## Submit your work as one ZIP file

You turn in an R assignment as one ZIP file: your whole course workspace, the folder you have open in VS Code, packed into a single file. Before you start, render the worksheet, and save the AI-use log in the same place as `README.md`, so that both are inside the workspace.

For an assignment that is not an R worksheet, put the files it asks for in one folder, then follow the same steps on that folder instead of your workspace.

**On Windows**

1. In the Explorer on the left side of VS Code, right-click `README.md` and select **Reveal in File Explorer**. A File Explorer window opens with `README.md` highlighted.
2. Click the up arrow (↑) to the left of the address bar at the top of that window. You should see your workspace's name in the list of folders.
3. Right-click your workspace's name, select **Compress to...**, then select **ZIP File**. (Some Windows versions show these as one item, **Compress to ZIP file**. On an older Windows, select **Send to**, then **Compressed (zipped) folder**.) A new file with the same name, ending in `.zip`, appears with its name highlighted. Press **Enter** to keep that name.
4. In Blackboard, open the assignment, attach that `.zip` file, and submit.

**On a Mac**

1. In the Explorer on the left side of VS Code, Control-click `README.md` and select **Reveal in Finder**. A Finder window opens with `README.md` highlighted.
2. In the menu bar at the top of the screen, select **Go**, then **Enclosing Folder**. You should see your workspace's name in the list of folders.
3. Control-click your workspace's name and select **Compress**. You should see a new file with the same name, ending in `.zip`.
4. In Blackboard, open the assignment, attach that `.zip` file, and submit.

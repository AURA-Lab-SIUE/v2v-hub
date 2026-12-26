# Read and Code Data in the Data Viewer

Read your sampled messages as a grid and enter codes in coding columns, without changing the original file.

Prefer to watch first? The walkthrough video [The data viewer and coding sheet](https://siue.yuja.com/V/Video?v=17489997&a=123495612) shows these steps.

## Steps

1. Open the Command Palette: **View**, then **Command Palette...** (or **Ctrl+Shift+P**; **Cmd+Shift+P** on a Mac).
2. Type `AURA: Open the data viewer` and press **Enter**.
3. Select **Pick a data file (CSV or Excel)**, choose your sample file (for the worksheet, your coding sheet, the file `coding-form.csv` in the `data` folder, which worksheet Task 0.2 makes; if you drew a sample with [guide 06](06-draw-your-coding-sample.md), `coding-sample.csv`), then select **Open in the data viewer**.
4. Select a column header to sort by it. Select it again to reverse the order.
5. Select **Add coding column**. Type the variable name from your codebook, for example `tone`.
6. Choose **Allowed values (a dropdown)**, then type your codebook values separated by commas, for example `positive, neutral, negative`.
7. When it asks **Will you code this variable twice to check your reliability?**, choose **Code it once**, unless you are coding the variable twice for a reliability check.
8. Click the first cell in the new column, type the first letters of a code, and press **Enter**. The cursor moves down one row.
9. When you have coded, select **Insert rebuild code**. It writes the R that joins your codes back onto the data, in a table named `coded_data`. If the code opens in a new file named **Untitled-1**, save it: **File**, then **Save**, and name it `rebuild-codes.R`. If a message says your file already rebuilds this sheet, select **Show it**.
10. Run the code. If no R is open at the bottom, run **AURA: Open an R terminal** from the Command Palette and wait for the `>`. In a file that ends in `.R`, select the lines, right-click them (on a Mac, Control-click or click with two fingers), and select **Run the selected lines in R**. In a worksheet, a file that ends in `.qmd`, select **Run Cell**, the words just above the code cell. The terminal prints your data with your new column at the end.

## What you should see

![](img/data-viewer.png){fig-alt="The R Companion data viewer titled coding-form (30 rows). Above the grid are the buttons Refresh, Add coding column, Hide pass 1, Insert rebuild code, and Write this view as R. The grid has the columns id, channel, and message, one Twitch chat message per row."}

![](img/coding-column.png){fig-alt="The data viewer after a coding column is added. The line under the buttons reads: reaction_only, row 1: 1. Saved, then the time and 1 coded cell(s). A new column named reaction_only on the right holds the code 1 in row 1, and the empty cell in row 2 is selected, ready for the next code."}

Your codes save by themselves to `data/derived/`, one row per coded cell. The original CSV never changes, so your new codes are not in it. For the worksheet, [the help page for Task 5.1](../../resources/help/data-wrangling.qmd#task-5-1) shows the line that uses them.

## If it does not work

If you typed a wrong code, select the cell, press **Delete** to clear it, and type the right code. (Keyboard undo also works: **Ctrl+Z**, or **Cmd+Z** on a Mac.)

If a cell stays empty after you press **Enter**, the code you typed is not one of your allowed values. Type it the way you spelled it in step 6.

If a red notice says `Backend 'lintr' requires lintr`, close it. It is about an extra this course does not use, and your code still runs.

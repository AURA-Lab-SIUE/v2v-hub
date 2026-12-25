# Draw Your Coding Sample

Draw a stratified random sample of messages that you, or anyone else, can draw again exactly.

## Steps

**No folder named `data`?** Look at the Explorer, the list of files and folders on the left side of VS Code. If no line in that list reads `data`, make the folder before you go on: [guide 08, Before you start](08-wrangling.md#before-you-start-put-both-files-in-your-data-folder) has the steps.

1. Load the course data first ([guide 04](04-load-the-course-data.md)).
2. Add this code below it:

    ```r
    set.seed(409)

    coding_sample <- chat %>%
      group_by(channel) %>%
      slice_sample(n = 30) %>%
      ungroup()
    ```

3. Change the `n` in `slice_sample()` so the total fits your time budget: seconds per message times number of messages. The course data has 50 channels, so `n = 30` can draw more than 1,000 messages. To see your total after step 5, type `nrow(coding_sample)` in the R terminal and press **Enter**.
4. Choose your own seed number for `set.seed()` and write it in your sampling plan.
5. Select the lines, then right-click them (on a Mac, Control-click or click with two fingers) and select **Run the selected lines in R** to run them. (Keyboard: **Ctrl+Enter**, or **Cmd+Enter** on a Mac.)
6. Save the sample as a CSV so you can code it. Click an empty line below your code. Then run **AURA: Write R code** and select **Save a table as a CSV file**. A box asks for the file name: type `data/coding-sample.csv` and press **Enter**. If a message asks **Run it now?**, do not select **Run it** yet: the code needs the change in step 7 first.
7. In the block it wrote, change `gaming` to `coding_sample` in the `write_csv(` line. Then select the block's lines, right-click them (on a Mac, Control-click or click with two fingers), and select **Run the selected lines in R** (keyboard: **Ctrl+Enter**, or **Cmd+Enter** on a Mac).

## What you should see

The lines that draw the sample print nothing new. `coding_sample` now holds up to `n` messages from each channel, and `nrow(coding_sample)` prints how many in all. Running the same lines again, seed line included, returns the same messages.

The save step prints the number of rows saved, the same as `nrow(coding_sample)`, and `coding-sample.csv` appears in the `data` folder in the Explorer.

## If it does not work

If running a line or pressing **Run Cell** opens a box titled **Run R code**, press **Esc**. No R is open yet. Do not pick **New R Interactive window** or **Create R terminal**. Instead, open the Command Palette, type `AURA: Open an R terminal`, and press **Enter**. Wait for the `>` at the bottom. Then run your file again from its first cell or line, because a new R has none of your tables.

If your draw changes from run to run, the `set.seed()` line did not run before it: select both blocks together and run them again. (Older code with `v2v::sample_messages(chat, n_per_channel = 30, seed = 409)` still works and draws the same rows.)

If R says `object 'gaming' not found`, the block ran before you did step 7. Change `gaming` to `coding_sample` and run the block again.

If R says `Cannot open file for writing` or `No such file or directory`, your workspace has no `data` folder yet. Click in the R terminal, type `dir.create("data")`, press **Enter**, and run the block again.

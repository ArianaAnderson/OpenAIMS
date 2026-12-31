# Connect a private Google Sheet

Without this, the website works, but each participant has to download their answers and send them to you. With it, answers are saved in your Google Sheet when they finish.

**Use made-up answers only until UCLA approves where the data is kept.** A personal Gmail account has no agreement with UCLA covering health information. For real participants, do these steps in an account and service that UCLA approves.

## Set it up

1. Go to [sheets.new](https://sheets.new) and name the Sheet "Open AIMS data". Do not share it with anyone who should not see responses.
2. Choose **Extensions**, then **Apps Script**.
3. Delete what is in the editor. Paste in all of [`storage/Code.gs`](../storage/Code.gs), and save.
4. Only if you will use held questionnaires: put the private file `held-instruments.json` in your Google Drive. Do not share it.
5. At the top of the editor, choose `setUp`, then **Run**. Google asks for permission. Because this is your own script, Google may say it is not verified. Choose **Advanced**, then continue.
6. Check that the Sheet now has the tabs "Surveys" and "Responses".
7. Choose **Deploy**, then **New deployment**, then the type **Web app**. Set **Execute as** to **Me**, and **Who has access** to **Anyone**. Choose **Deploy**.
8. Copy the web app address. It ends in `/exec`.
9. On GitHub, open [`js/config.js`](../js/config.js), choose the pencil, and paste the address between the quotation marks after `STORAGE_URL =`. Commit the change. The website updates in a few minutes.

"Anyone" lets participants send answers without a Google account. It does not let them read anything.

## Check it

1. Make a short survey with the intake form. The last page shows a survey ID and a results key.
2. Take it with made-up answers. The end page should say the answers are saved.
3. On the results page, enter the survey ID and key, and download the response.
4. Try a wrong key. It should be refused.

## Who can see what

| Person | Can do |
|---|---|
| You, and anyone you share the Sheet with | See everything |
| Someone who made a survey | Get that survey's responses, using its results key |
| Participants, or anyone with a survey link | Add a response. They cannot read any |

The results key is shown only once, to the person who makes the survey. The Sheet keeps only a fingerprint of it, so a lost key cannot be recovered. You can still read that survey's responses in the Sheet.

## Use a held questionnaire

The wording of 19 questionnaires is not on the website. [`RIGHTS.md`](RIGHTS.md) says who to ask.

1. Get written permission and keep it on file.
2. Make the survey with the intake form. It will not open yet.
3. In the "Surveys" tab, find the survey's row. Type the questionnaire's code in the "licensed" cell. Separate several codes with spaces, such as `B015 B080`.
4. Open the survey link again.

Anyone who has that survey's link can then see the wording. Check that your permission allows this.

## Later changes to the script

After pasting a new version of `Code.gs`, choose **Deploy**, **Manage deployments**, the pencil, **New version**, and **Deploy**. The address stays the same.

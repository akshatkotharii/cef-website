# How to put a project on the website

You can do all of this on github.com. No software is needed.

## 1. Open the file
Go to https://github.com/akshatkotharii/cef-website/blob/main/src/js/content.js and click the pencil icon (**Edit this file**).

## 2. Add the project
Press Ctrl+F (Cmd+F on a Mac) and search for `const PROBLEMS=[`. Paste a project between the square brackets.

The example below is filled in for the Cool roofs project. Change the words, keep the punctuation exactly as it is, and keep the commas between lines.

```
const PROBLEMS=[
{slug:"cool-roofs",
 title:"Cool roofs from open data",
 cat:"Research",
 status:"Open",
 closes:"2026-12-28",
 spots:9,
 commit:"8 to 10 hours a week for 4 weeks",
 skills:["Python","Maps and GIS","Remote sensing"],
 desc:"Map and size cool roof potential in Chandigarh using open satellite data.",
 mentor:"Prof. Name",
 time:"Winter break, 4 weeks",
 problem:["First paragraph: what the problem is.","Second paragraph: why it matters."],
 objective:"One sentence on what you will build or find.",
 parts:[["1A","Size the prize","Beginner","An interactive map of roof area, heat and savings."],
        ["1B","Spot them from space","Intermediate","A cool roof detector with Sentinel-2 and Open Buildings."],
        ["1C","Label smarter","Advanced","An active learning loop comparing labelling strategies."]],
 terms:"This is a learning project: no paper, author credit or recommendation is guaranteed."}
];
```

To add a second project, put a comma after the closing `}` of the first one, then paste the next `{...}`.

| Line | What it does |
|---|---|
| slug | The web address: cleanenergyforum.in/research/**cool-roofs**/. Use lowercase letters and dashes. |
| status | `"Open"` shows the application form. Other values: `"In progress"`, `"Completed"`, `"Closed"`. |
| closes | The last day to apply (YYYY-MM-DD). The form closes by itself after this date. |
| spots, commit, skills | Shown on the page. The skills also appear as tick boxes on the form. |
| parts | Optional. Applicants choose a part and a second choice. Leave it out if the project has no parts. |
| terms | Optional. A sentence applicants must tick before applying. |
| mentor, time, team, partner | Optional. Leave out anything you don't have yet; that line simply won't show. |

## 3. Save
Click **Commit changes**, then **Commit changes** again.

GitHub builds the site, which takes about 3 minutes. You can watch it in the **Actions** tab, where a green tick means done. Cloudflare then publishes it within a minute. The project appears on the Research page, the Home page, in the sitemap, and with its own link-preview image.

If the Actions tab shows a red cross, there is a typo, usually a missing comma or quote mark. The live site does not change until it's fixed. Open the file again and compare it with the example above, or send the details to us (or to Claude) to add.

## Applications
Applications land in the **Project applications** tab of the Google Sheet, with one row per application. The columns include project, part and second choice, solo or team, team size, teammates, whether a solo applicant wants to be matched, skills, and where they heard about it (Source).

Filter the sheet by project and part. Teams that applied together are ready to go. Group the solo applicants who ticked "Match me" into teams.

## Closing or finishing a project
- **Closing applications:** change `status:"Open"` to `status:"Closed"`, or let the closing date pass.
- **Showing progress later:** add `team:["Name (Lead)","Name"]`, `mile:[["Kick-off","Done","done"],["Midpoint","In progress","now"]]`, `progress:"..."`, `outcome:"..."` and `outputs:[["Report","PDF"]]`. Each line you add becomes a section on the project page.

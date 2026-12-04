# Teacher Reading Notebook

Open `index.html` in a browser to try the activity. Teachers enter their first names, click or tap a sentence in each article, choose a response stem, and write a short response. They can edit each track before submitting both together. Additional thoughts are optional. Drafts are saved in the current browser when local storage is available.

## Publish on GitHub Pages

For a new site, upload `index.html`, `notebook.css`, `notebook.js`, `articles.js`, and `.nojekyll` to the repository root. In **Settings → Pages**, choose **Deploy from a branch**, select the branch containing the files and **/ (root)**, then save.

To add it to an existing GitHub Pages site, place those files together in a `teacher-reading-notebook` subfolder inside its publishing folder. Share the URL ending in `/teacher-reading-notebook/`.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Receive submissions

The default version downloads a text file when a teacher clicks **Submit my tracks**. The teacher can share that file with you.

For online collection, create a form in your Formspree account and copy its public endpoint from the form’s Integration tab. Set `submissionEndpoint` at the top of `notebook.js` to that URL, then publish the updated file. Submissions will appear in the form’s dashboard. The form receives each teacher’s first name, both chosen sentences and responses, and any additional thoughts. Open the published notebook in a fresh browser session and submit a sample to verify delivery before sharing the activity.

[Formspree form setup](https://help.formspree.io/articles/building-your-form/building-an-html-form/)

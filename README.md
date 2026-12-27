# H4rmony Food

An app by [The H4rmony Project](https://theh4rmonyproject.org/).

**See what you eat. See what you pay. See what nature pays.**

A static, mobile-friendly food price calculator, nutrient guide and separate environmental reference. No build, API key, database or server application is needed.

## Saved products

In Price split, enter a price and pack size and tap the bookmark beside the product name. Open Saved to reload or remove a product. Bookmarks are stored in this browser on this device. Clearing site data removes them.

## Citation

Use Cite to copy the reference for H4rmony Food by Jorge Vallego (2026), version 1.3. On GitHub Pages the reference uses the current app URL.

## Portion prices and pack weights

In **Food nutrients**, select a food, enter your portion weight in grams and optionally enter the price per kilogram in pounds. A 150 g portion at £2.00/kg costs £0.30. The **Go to Price per kg** shortcut in **How it works** opens this field.

**Price split** shows each nutrient’s weight in the whole pack and its estimated share of the price by weight.

## Comparing nutrient costs

The price share for a nutrient is its fraction of the portion weight multiplied by the portion price. Rows can overlap. Energy has no mass.

Choose a food and enter its price per kilogram, then select **Compare nutrient costs**. Search for another food and enter its price. Each row shows the cost of buying enough of either food to supply the stated amount. A dash appears for unavailable, trace or zero quantities in this comparison. For cooked lentils, divide the price of the dry lentils used by the weight in kilograms after cooking.

## Publish on GitHub Pages

1. Extract the ZIP on a computer. Keep the icons folder and all the loose files together.
2. Create a new empty public repository at [github.com/new](https://github.com/new). The suggested name is **h4rmony-food**. The repository and its published contents will be public.
3. Use **uploading an existing file** or **Add file → Upload files**. Drag the extracted contents into the upload area, including the icons directory. Commit to main. Check that index.html appears at the top of the repository. Uploading the ZIP itself will not deploy the app.
4. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then **main** and **/(root)**. Save.
5. When the deployment finishes, use **Visit site**. The usual address is `https://YOUR-USERNAME.github.io/h4rmony-food/`. Open the HTTPS link directly on your phone. Use the URL shown in Pages if you chose a different repository name or domain.
6. For updates, replace the relevant files and commit to main. The optional .nojekyll file is included for direct static hosting.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Scan an English label

Open **Price split → Scan label → Use camera**. Allow camera access. Hold the phone parallel to the panel and fill the frame with the per 100 g or per 100 ml column. Tap **Capture**. Check every value, especially decimal points and serving columns. Enter any missing pack size or price. To add a shelf price separately, tick **Scan a separate price tag** and take another picture.

**Take a photo** requests the phone camera where supported. **Choose photo** opens an existing image. Manual entry is always available. If the camera preview fails, open the HTTPS page directly in Safari or Chrome and check site permissions. An in-app browser may restrict camera access.

Scanning uses local Tesseract.js text recognition. Images are processed in the browser and the app never sends them to a server. Your phone may keep photos taken with its camera app. Saved products use browser storage tied to this origin. Bookmarks from another host will not automatically transfer. Submitted online searches send the search term or barcode to Open Food Facts. The initial page, data and scanning assets require an internet connection. Live search also depends on Open Food Facts availability.

## Testing and troubleshooting

For a desktop preview, run `python -m http.server 8000` from this directory and open [localhost](http://localhost:8000/). Opening index.html directly from the file manager can block workers or data loading. For a phone, use the deployed HTTPS page.

If scanning fails, check that worker.min.js, tesseract.min.js, tesseract-core-lstm.wasm.js and eng.traineddata.gz are served from the same directory as index.html. Keep eng.traineddata.gz compressed. Check that icons/ contains the SVG files. The first scan loads several MB.

## Data and credits

- The price split is proportional to weight, an illustration of composition. Actual ingredient prices are unknown.
- Product catalogue and live lookup from [Open Food Facts](https://world.openfoodfacts.org/) under [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). The adapted catalogue is foods.json.
- Public Health England, [CoFID 2021](https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid). Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- Poore and Nemecek (2018), via Our World in Data for [emissions](https://ourworldindata.org/grapher/ghg-per-kg-poore) and [freshwater withdrawals](https://ourworldindata.org/grapher/water-withdrawals-per-kg-poore). See Environment for the electricity comparison and limitations.
- Tesseract.js, Tesseract.js Core, English language data, Lucide icons and Manrope font. Keep licenses.txt and the source acknowledgements with the distribution.

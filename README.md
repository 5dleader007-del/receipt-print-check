# Receipt Print Check

Print a calibration strip or a sample ticket on a **58 mm or 80 mm receipt printer**. Use it to find clipped totals, incorrect scaling and uneven margins before printing a live order.

**[Download ZIP](https://github.com/5dleader007-del/receipt-print-check/archive/refs/heads/main.zip)** · [80 mm sample SVG](calibration.svg) · [Report a printer issue](https://github.com/5dleader007-del/receipt-print-check/issues)

<img src="calibration.svg" alt="Calibration sheet showing edge marks, a 40 mm ruler, square and tone samples" align="right" width="205">

## First print

1. Download and extract the ZIP. Keep the files together.
2. Open **index.html** in a current desktop browser. The tool works offline without a server, account or installation.
3. Choose the paper roll. The starting print areas are 48 mm on a 58 mm roll and 72 mm on an 80 mm roll. Adjust the width to match your printer.
4. Select **Calibration** and **Print sheet**. Choose the correct roll in your printer driver. Set the scale to 100%, remove margins and disable headers and footers.
5. Measure the printed ruler from 0 to 40. Enter that length in **Check a printed sheet** to see the actual print scale. A 38 mm reading means the output is at 95% of the requested size.

Choose **Customer** to check right-aligned amounts and **Kitchen** to check item quantities and preparation notes. All orders are fictional. Use **Save SVG** to share a test sheet without sending order data.

<br clear="right">

## Reading the result

| What you see | What to try |
| --- | --- |
| Fewer than six marks on the left | Shift the content right in 0.5 mm steps. |
| Fewer than six marks on the right | Shift the content left. |
| Both sides clip | Reduce the print width. Check the roll setting in the driver. |
| The 40 mm ruler is short or long | Turn off Fit to page and check scaling. The app uses a 0.5 mm tolerance as a guide. |
| The 10 mm square is taller than it is wide | Check feed consistency and the printer driver's geometry settings. |
| Gray blocks appear identical | Check dithering or grayscale settings. Some drivers convert all tones to black. |

The exported SVG and print layout use physical millimetres. The on-screen preview fits the available space. A printer driver may override the page dimensions or add a non-printable margin. The column sample uses scaled browser text. It does not measure the printer's native character capacity.

## For maintainers

The browser loads `index.html`, `style.css`, `app.js` and `sheet.js` directly. There are no dependencies, network requests, analytics, stored orders or direct USB commands. The browser and the operating system handle printing.

Run the geometry and receipt tests with Node.js 20 or newer.

```sh
node --test test.cjs
```

To regenerate the example after changing the calibration sheet, run

```sh
node -e "require('node:fs').writeFileSync('calibration.svg', require('./sheet.js').render().svg)"
```

When reporting a problem, include the printer model, roll width, browser, driver settings, measured ruler length and missing edge marks. Use the generated samples and omit real customer information. Pull requests with reproducible cases and focused tests are welcome.

## License

[MIT](LICENSE) · Developed by ISHTIAQ

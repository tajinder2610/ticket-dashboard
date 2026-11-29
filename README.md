# Support ticket dashboard

A small React + Vite app that lists three support tickets, lets you filter them by status, and lets you change a ticket's status from the list. The "API" is a fake one in `src/mockApi.js`, so there's no backend to set up.

## Running it

You need Node 18 or newer. `node_modules` is already in the zip, so you can skip `npm install`:

    cd ticket-dashboard
    npm run dev

Then open http://localhost:5173.

The npm scripts call Vite through `node ./node_modules/vite/bin/vite.js` instead of the usual `vite` command. I did that because unzipping on Windows drops the `.bin` shortcuts and `npm run dev` fails with "'vite' is not recognized". If something still looks off, run `npm install` once and try again.

## Seeing the failed save

The mock API is rigged so the first save after every page load fails. After that, saves work. Reloading the page resets it, so you can reproduce the failure as often as you like.

1. Open the app and wait for the tickets to load (about a second).
2. On ticket #101, which starts as Open, pick "Resolved" in the dropdown.
3. After a moment the row turns red and says it couldn't save "Resolved". The badge still reads **Open**, because that's the last status that actually saved. There's a "Retry save" button next to the message.

## Checking the retry

1. Click "Retry save".
2. The row says "Saving..." for a moment, then the badge switches to **Resolved** and the error goes away.
3. The filters should now agree. The Open count drops to 0 and Resolved goes up to 2. Click "Open" and you'll get the "No tickets are marked Open" message with a button to show everything. Click "Resolved" and you'll see #101 and #103.

## Keyboard

Everything is reachable with Tab. Enter or Space on a filter button applies it. On a status dropdown, the arrow keys change the value and the change saves right away. "Retry save" is a normal button, so Enter or Space works there too. Save results are also announced for screen readers.

## Where things are

- `src/mockApi.js`: the fake API. Loading takes 800ms and saving takes 600ms, and the very first save throws an error.
- `src/App.jsx`: the list, the filters, and the save/retry logic. The ticket list only ever holds saved statuses, and a pending or failed attempt is tracked separately. That's how the old status stays visible after a failure.
- `src/styles.css`: styling.

If you want a production build, `npm run build` puts it in `dist/`.

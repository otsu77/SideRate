# Manual price fixtures

Run `python -m http.server 8000` from the repository root, load the unpacked extension, then open each file in this directory through `http://localhost:8000/demo/fixtures/`.

- `saas.html`: regular and split-markup prices, plus hidden text.
- `shopping.html`: grouped prices and a flex layout that SideRate must leave unchanged.
- `travel.html`: localized number formats and `aria-hidden` content.
- `booking.html`: booking prices and a dynamically inserted price.

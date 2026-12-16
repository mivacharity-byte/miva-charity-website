from pathlib import Path
import sys

# Run this script from the root of your miva-charity-website project.
target = Path("frontend/src/pages/AdminArea.jsx")

if not target.exists():
    print("ERROR: frontend/src/pages/AdminArea.jsx was not found.")
    print("Run this script from the root folder of the Miva Charity project.")
    sys.exit(1)

source = target.read_text(encoding="utf-8")
original = source

old_loader = """    load(id)
      .then((d) => setForm({ ...d }))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));"""

new_loader = """    load(id)
      .then((d) => {
        // HTML date inputs require YYYY-MM-DD, while the API returns
        // published_at as a full datetime string.
        const dateFields = Object.fromEntries(
          fields
            .filter((field) => field.type === 'date')
            .map((field) => [
              field.key,
              d[field.key] ? String(d[field.key]).slice(0, 10) : '',
            ])
        );

        setForm({ ...d, ...dateFields });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));"""

if old_loader not in source:
    raise SystemExit(
        "Could not find the expected AdminEditor load block. "
        "No changes were made. Please check that this is the expected AdminArea.jsx."
    )
source = source.replace(old_loader, new_loader, 1)

old_submit = """  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      await save(edit ? id : null, form);
      window.location.href = back;"""

new_submit = """  async function submit(e) {
    e.preventDefault();
    setError('');

    if (
      type === 'News post' &&
      form.status === 'published' &&
      !form.published_at
    ) {
      setError('Choose a publication date before publishing this news post.');
      return;
    }

    setBusy(true);

    try {
      const payload =
        type === 'News post'
          ? { ...form, published_at: form.published_at || null }
          : form;

      await save(edit ? id : null, payload);
      window.location.href = back;"""

if old_submit not in source:
    raise SystemExit(
        "Could not find the expected AdminEditor submit block. "
        "No changes were made. Please check that this is the expected AdminArea.jsx."
    )
source = source.replace(old_submit, new_submit, 1)

old_news_fields = """const newsFields = [
  { key: 'title', label: 'Post title *', required: true },
  {
    key: 'content',
    label: 'Article content',
    type: 'textarea',
    wide: true,
    rows: 10,
  },
  { key: 'image_url', label: 'Cover image URL', wide: true },"""

new_news_fields = """const newsFields = [
  { key: 'title', label: 'Post title *', required: true },
  {
    key: 'content',
    label: 'Article content',
    type: 'textarea',
    wide: true,
    rows: 10,
  },
  {
    key: 'published_at',
    label: 'Publication date *',
    type: 'date',
    wide: true,
  },
  { key: 'image_url', label: 'Cover image URL', wide: true },"""

if old_news_fields not in source:
    raise SystemExit(
        "Could not find the expected newsFields block. "
        "No changes were made. Please check that this is the expected AdminArea.jsx."
    )
source = source.replace(old_news_fields, new_news_fields, 1)

if source == original:
    raise SystemExit("No changes were applied.")

target.write_text(source, encoding="utf-8")
print("SUCCESS: AdminArea.jsx now includes a manual News publication date.")
print("Existing code outside the three targeted News date changes was preserved.")

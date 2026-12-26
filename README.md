# Open Industrial IoT Lab

[Lab website](https://open-iiot-lab.github.io/) · Zhejiang University

## Local preview

```sh
bundle install
bundle exec jekyll serve
```

Open [the local site](http://127.0.0.1:4000/).

## Update publications

Edit `assets/bibliography/publications.bib` and list each key under its
theme in `_data/research.yml`. Keep existing keys stable to preserve shared
links. Research labels and project names in `_data/resources.yml` are also
searchable in the archive.

Run the importer with Python, bibtexparser 1.x and PyYAML before building.
It checks the research and resource references, rewrites the bibliography
and regenerates the Markdown records under `_publications/`.

```sh
python scripts/import_publications.py
```

## Build and check

```sh
bundle exec jekyll build
python scripts/check_links.py _site
```

## Theme

[academic-homepage — Nostalgia 1990s](https://github.com/luost26/academic-homepage-nostalgia-1990s) · MIT License

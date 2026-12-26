(function () {
    'use strict';
    var form = document.getElementById('publication-filters');
    if (!form) return;
    var search = document.getElementById('publication-search');
    var year = document.getElementById('publication-year');
    var type = document.getElementById('publication-type');
    var topic = document.getElementById('publication-topic');
    var code = document.getElementById('publication-code');
    var empty = document.getElementById('publication-empty');
    var navigation = document.getElementById('navbar-year');
    var sections = Array.from(document.querySelectorAll('.classic-archive-year'));
    var records = Array.from(document.querySelectorAll('#publication-archive .classic-publication')).map(function (element) {
        var fields = Array.from(element.querySelectorAll('h3, .classic-publication-authors, .classic-publication-venue, .classic-publication-status'));
        var links = Array.from(element.querySelectorAll('.classic-publication-links a[target="_blank"]'));
        var text = fields.map(function (field) { return field.textContent; });
        links.forEach(function (link) { text.push(link.textContent, link.href); });
        text.push(element.dataset.key, element.dataset.keywords);
        return {
            element: element,
            text: normalize(text.join(' ')),
            year: element.dataset.year,
            kind: element.dataset.kind,
            topics: element.dataset.topics.split(' '),
            code: element.dataset.code === 'true'
        };
    });

    function normalize(text) {
        return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[\u2010-\u2015]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/,/g, ' ');
    }

    function filter() {
        var terms = normalize(search.value).split(/\s+/).filter(Boolean);
        var matchingYears = new Set();
        records.forEach(function (record) {
            var match = (!year.value || record.year === year.value)
                && (!type.value || record.kind === type.value)
                && (!topic.value || record.topics.indexOf(topic.value) !== -1)
                && (!code.checked || record.code)
                && terms.every(function (term) { return record.text.indexOf(term) !== -1; });
            record.element.hidden = !match;
            if (match) matchingYears.add(record.year);
        });
        sections.forEach(function (section) {
            section.hidden = !matchingYears.has(section.dataset.year);
            navigation.querySelector('[data-year="' + section.dataset.year + '"]').hidden = section.hidden;
        });
        navigation.hidden = matchingYears.size === 0;
        empty.hidden = matchingYears.size !== 0;
        document.dispatchEvent(new Event('publications:filtered'));
    }

    function setOption(select, value) {
        select.value = value || '';
        if (select.selectedIndex < 0) select.selectedIndex = 0;
    }

    function readFilters(params) {
        search.value = params.get('q') || '';
        setOption(year, params.get('year'));
        setOption(type, params.get('type'));
        var requested = params.get('topic');
        if (requested === 'wireless') requested = 'networks';
        if (requested === 'sensing') requested = 'intelligence';
        setOption(topic, requested);
        code.checked = params.get('code') === '1';
    }

    function anchor() {
        try {
            return document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
        } catch (error) {
            return null;
        }
    }

    function writeFilters(keepAnchor) {
        var url = new URL(window.location.href);
        var values = {q: search.value.trim(), year: year.value, type: type.value, topic: topic.value, code: code.checked ? '1' : ''};
        Object.keys(values).forEach(function (key) {
            if (values[key]) url.searchParams.set(key, values[key]);
            else url.searchParams.delete(key);
        });
        // A new search supersedes the previously linked paper or year.
        var target = anchor();
        if (!keepAnchor && target && target.closest('.classic-archive-year')) url.hash = '';
        if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url.href);
    }

    function update() {
        filter();
        writeFilters(false);
    }

    function revealAnchor() {
        var target = anchor();
        if (!target || !target.closest('.classic-archive-year') || !target.closest('[hidden]')) return;
        // Existing shared links may combine a paper with filters that exclude it.
        readFilters(new URLSearchParams());
        filter();
        writeFilters(true);
        target.scrollIntoView();
    }

    function restore() {
        readFilters(new URLSearchParams(window.location.search));
        filter();
        revealAnchor();
    }

    form.hidden = false;
    form.addEventListener('input', update);
    form.addEventListener('submit', function (event) { event.preventDefault(); update(); });
    form.addEventListener('reset', function (event) {
        event.preventDefault();
        readFilters(new URLSearchParams());
        update();
    });
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', revealAnchor);
    restore();
}());

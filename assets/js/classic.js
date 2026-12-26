(function () {
    var navigation = document.querySelector('.classic-year-navigation');
    if (!navigation) return;
    var links = Array.from(navigation.querySelectorAll('a[data-year]'));
    var sections = links.map(function (link) { return document.getElementById(link.hash.slice(1)); });
    function update() {
        var visible = sections.filter(function (section) { return section && !section.closest('[hidden]'); });
        var current = visible[0];
        var atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
        visible.forEach(function (section) {
            if (atEnd || section.getBoundingClientRect().top <= 24) current = section;
        });
        links.forEach(function (link) {
            if (current && link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }
    var pending = false;
    function scheduleUpdate() {
        if (pending) return;
        pending = true;
        requestAnimationFrame(function () { update(); pending = false; });
    }
    window.addEventListener('scroll', scheduleUpdate, {passive: true});
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('hashchange', update);
    document.addEventListener('publications:filtered', update);
    if (document.fonts) document.fonts.ready.then(update);
    update();
})();

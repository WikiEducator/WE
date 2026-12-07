(function() {
  var weAPI = mw.config.get('wgServer') + '/api.php';

  function mwAPI(data, success, failure) {
    if (!data.hasOwnProperty('format')) {
      data.format = 'json';
    }
    $.ajax({
      url: weAPI,
      data: data,
      async: false,
      dataType: 'json',
      type: 'POST',
      success: success,
      error: failure || function() {} // silently fail!
    });
  }

  var options;
  var canonicalPagePrefix;
  var lastChapter = '';

  function addPages(d) {
    var done = false;
    console.log(d);
    if (d && d.hasOwnProperty('query') && d.query.hasOwnProperty('allpages')) {
      var allpages = d.query.allpages;
      console.log(allpages);
      for (page in allpages) {
        console.log(page, allpages[page].title);
        if (allpages[page].title.indexOf(canonicalPagePrefix) === 0) {
          rawtitle = allpages[page].title;
          parts = rawtitle.split('/');
          if (parts.length > 1) { // in theory, should always be true
            var basename = parts[parts.length-1];
            // ignore pages where basename starts with space
            if (basename.charAt(0) == ' ') {
              break;
            }
            // if the second component changes and there is no page
            // at that level, generate a chapter heading
            if ((parts[1].length > 0) && (parts[1] != lastChapter) && (parts.length>2)) {
              lastChapter = parts[1];
              console.log('chapter:', lastChapter, parts);
              collectionCall('AddChapter', [lastChapter]);
            }
          }
          if (allpages[page].ns > 0) {
            rawtitle = rawtitle.substring(rawtitle.indexOf(':')+1);
          }
          console.log(rawtitle);
          collectionCall('AddArticle', [mw.config.get('wgNamespaceNumber'), rawtitle, 0]);
          
          $('#WEbookmakerList').append('<li>' + allpages[page].title + '</li>');
        } else {
          done = true;
          break;
        }
      }
    }
    if (!done && d && d['continue'] && d['continue'].apcontinue) {
      $.extend(options, d['continue']);
      console.log('apcontinue=', options.apcontinue);
      setTimeout(findPages, 1);   // iterate, without blowing stack
    }
    return false;
  }

  function findPages() {
    mwAPI(options, addPages);
  }

  function bookmaker() {
    console.log('bookmaker');
    if($('#WEbookmaker').length === 0) {
      $('body').append('<div id="WEbookmaker" style="display:none"><ul id="WEbookmakerList" style="font-size: smaller;"></ul></div>');
    }
    $('#WEbookmaker').dialog({
      title: 'Bookmaker',
      width: 600,
      height: 400
    });
    collectionCall('AddArticle', [mw.config.get('wgNamespaceNumber'), mw.config.get('wgTitle'), 0]);
    canonicalPagePrefix = ((mw.config.get('wgNamespaceNumber') > 0) ? mw.config.get('wgCanonicalNamespace') + ':' : '') + mw.config.get('wgTitle');
    $('#WEbookmakerList').append('<li>' + canonicalPagePrefix + '</li>');
    canonicalPagePrefix += '/';
    options = {
      action: 'query',
      list: 'allpages',
      apnamespace: mw.config.get('wgNamespaceNumber'),
      apprefix: mw.config.get('wgTitle') + '/',
      apfilterredir: 'nonredirects',
      aplimit: 10
    };
    findPages();
  }

  // load the jQuery UI bundled with MediaWiki (and its CSS) if needed
  mw.loader.using('jquery.ui').then(bookmaker);
}());


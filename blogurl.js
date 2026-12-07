(function () {
function main($) {
  var url = '',
      token = '',
      text = '';

  function API(data, success, failure) {
    data.action || (data.action = 'query');
    data.format || (data.format = 'json');
    $.ajax({
      url: mw.config.get('wgServer') + '/api.php',
      type: 'POST',
      data: data,
      success: success,
      error: failure
    });
  }

  console.log("blogURL", mw.config.get('wgUserName'), mw.config.get('wgTitle'));
  if (mw.config.get('wgUserName') == mw.config.get('wgTitle').split('/')[0]) {
    //console.log('my course dashboard');
    $('a#Blog').next().after('<br /><form action="#"><label for="blogURL">Update Blog URL:</label>&nbsp;&nbsp;<input type="text" id="blogURL" name="blogURL" size="60" /><input type="submit" value="Update" id="weUBU"/><span id="weUBSpinner" style="display: none"></span></form>');
    mw.loader.using('jquery.spinner').then(function () {
      $('#weUBSpinner').append($.createSpinner({ size: 'small' }));
    });
  }
  // get the current URL and populate the form
  API({
    titles: mw.config.get('wgPageName'),
    prop: 'revisions',
    rvprop: 'content'
  }, function(d) {
    var i, r;
    //console.log(d);
    if (d && d.query && d.query.pages) {
      for (i in d.query.pages) {
        if (i > 0) {
          text = d.query.pages[i].revisions[0]['*'];
          //console.log(text);
          r = /{{CourseBlog\|(?:1=)?([^} ]+)/.exec(text);
          //console.log(r);
          if (r && r.length > 1) {
            url = $.trim(r[1]);
            //console.log('url', url);
            $('#blogURL').val(url);
          }
        }
      }
    }
  });
  // get an edit (csrf) token
  API({
    meta: 'tokens'
  }, function(d) {
    //console.log(d);
    if (d && d.query && d.query.tokens) {
      token = d.query.tokens.csrftoken;
      //console.log('token', token);
    }
  });
  // activate the submit button
  $('#weUBU').click(function() {
    var newurl = $.trim($('#blogURL').val());
    //console.log(text);
    if (token && text && (url != newurl)) {
      text = text.replace(/{{CourseBlog\|[^}]+/, '{{CourseBlog|1=' + newurl);
      $('#weUBU').hide();
      $('#weUBSpinner').show();
      API({
        action: 'edit',
        token: token,
        summary: 'updated Blog URL',
        text: text,
        title: mw.config.get('wgPageName')
      }, function() {
        window.location.replace(mw.config.get('wgServer') + '/' + mw.config.get('wgPageName') + '?weToken=' + Math.random());
      });
    }
    return false;
  });
}
// MediaWiki >= 1.27 loads mw/jQuery asynchronously and runs RLQ when ready;
// older versions have them loaded before the page body
if (window.jQuery && window.mw) {
  jQuery(main);
} else {
  (window.RLQ = window.RLQ || []).push(function () { jQuery(main); });
}
}());

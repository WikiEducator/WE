(function () {
  'use strict';

  const form = [
    {
      name: 'Name',
      label: 'Full name:',
      type: 'name',
      req: true,
      note: 'Required',
      err: 'Please supply your full name'
    },
    {
      //name: 'Email'
      //label: 'Email address:'
      //type: 'text'
      //note: 'Publicly displayed in profile'
      name: 'Employer',
      label: 'Organization:',
      type: 'text',
      note: 'Employer, university, school, or other affiliation'
    },
    {
      name: 'Occupation',
      label: 'Role:',
      type: 'text',
      note: 'Occupation, title, student level, etc.'
    },
    {
      name: 'Nationality',
      label: 'Nationality:',
      type: 'flagc'
    },
    {
      name: 'Country',
      label: 'Country:',
      type: 'flagc',
      note: 'Normal residence'
    },
    {
      name: 'Languages',
      label: 'Languages:',
      type: 'text',
      note: 'Comma separated list of written fluencies'
    },
    {
      name: 'about',
      label: 'About:',
      type: 'textarea',
      note: 'Please enter at least a sentence or two describing your interests and background.'
    }
  ];
  const infobox = [
    'Name',
    'Email',
    'Boxes',
    'Photo',
    'Employer',
    'Website',
    'Blog',
    'Occupation',
    'Nationality',
    'Languages',
    'Country',
    'Skype address',
    'Other roles',
    'WM'
  ];
  let formtitle = 'User Profile';
  const rform = {};
  const autorow = [];

  const entityMap = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': '&quot;',
    "'": '&#39;',
    "/": '&#x2F;'
  };

  const countries = [
    "", "Afghanistan", "Albania", "Algeria", "American Samoa", "Andorra",
    "Angola", "Anguilla", "Antarctica", "Antigua and Barbuda", "Argentina",
    "Armenia", "Aruba", "Australia", "Austria", "Azerbaijan", "Bahamas",
    "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize",
    "Benin", "Bermuda", "Bhutan", "Bolivia", "Bosnia and Herzegovina",
    "Botswana", "Bouvet Island", "Brazil", "British Indian Ocean Territory",
    "Brunei Darussalam", "Bulgaria", "Burkina Faso", "Burundi", "Cambodia",
    "Cameroon", "Canada", "Cape Verde", "Cayman Islands",
    "Central African Republic", "Chad", "Chile", "China",
    "Christmas Island",
    "Cocos (Keeling) Islands", "Colombia", "Comoros", "Congo",
    "Cook Islands", "Costa Rica",
    "Cote D'ivoire", "Croatia", "Cuba", "Cyprus", "Czech Republic",
    "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador",
    "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia",
    "Ethiopia", "Falkland Islands (Malvinas)", "Faroe Islands",
    "Fiji", "Finland", "France", "French Guiana", "French Polynesia",
    "French Southern Territories", "Gabon", "Gambia", "Georgia", "Germany",
    "Ghana", "Gibraltar", "Greece", "Greenland", "Grenada", "Guadeloupe",
    "Guam", "Guatemala", "Guinea", "Guinea-bissau", "Guyana", "Haiti",
    "Heard Island and Mcdonald Islands", "Holy See",
    "Honduras", "Hong Kong", "Hungary", "Iceland", "India", "Indonesia",
    "Iran", "Iraq", "Ireland", "Israel", "Italy",
    "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati",
    "Korea, Democratic People's Republic of", "Korea, Republic of",
    "Kuwait", "Kyrgyzstan", "Lao People's Democratic Republic",
    "Latvia", "Lebanon", "Lesotho", "Liberia", "Libyan Arab Jamahiriya",
    "Liechtenstein", "Lithuania", "Luxembourg", "Macao",
    "Macedonia", "Madagascar", "Malawi",
    "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands",
    "Martinique", "Mauritania", "Mauritius", "Mayotte", "Mexico",
    "Micronesia, Federated States of", "Moldova, Republic of",
    "Monaco", "Mongolia", "Montserrat", "Morocco", "Mozambique",
    "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands",
    "Netherlands Antilles", "New Caledonia", "New Zealand", "Nicaragua",
    "Niger", "Nigeria", "Niue", "Norfolk Island",
    "Northern Mariana Islands", "Norway", "Oman", "Pakistan", "Palau",
    "Palestinian Territory", "Panama", "Papua New Guinea",
    "Paraguay", "Peru", "Philippines", "Pitcairn", "Poland", "Portugal",
    "Puerto Rico", "Qatar", "Reunion", "Romania", "Russian Federation",
    "Rwanda", "Saint Helena", "Saint Kitts and Nevis", "Saint Lucia",
    "Saint Pierre and Miquelon", "Saint Vincent and The Grenadines",
    "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia",
    "Senegal", "Serbia and Montenegro", "Seychelles", "Sierra Leone",
    "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia",
    "South Africa", "South Georgia",
    "Spain", "Sri Lanka", "Sudan", "Suriname", "Svalbard and Jan Mayen",
    "Swaziland", "Sweden", "Switzerland", "Syrian Arab Republic",
    "Taiwan", "Tajikistan",
    "Tanzania", "Thailand", "Timor-leste",
    "Togo", "Tokelau", "Tonga", "Trinidad and Tobago", "Tunisia",
    "Turkey", "Turkmenistan", "Turks and Caicos Islands", "Tuvalu",
    "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom",
    "UNESCO", "USA",
    "Uruguay", "Uzbekistan", "Vanuatu", "Venezuela", "Viet Nam",
    "Virgin Islands, British", "Virgin Islands, U.S.", "Wallis and Futuna",
    "Western Sahara", "Yemen", "Zambia", "Zimbabwe"
  ];

  // exceptions mapping country to flag name
  const flags = {
    "Bahamas": "the Bahamas",
    "Brunei Darussalam": "Brunei",
    "Holy See": "the Vatican City",
    "Korea, Republic of": "South Korea",
    "Netherlands": "the Netherlands",
    "United Arab Emirates": "the United Arab Emirates",
    "Micronesia, Federated States of": "the Federated States of Micronesia",
    "Palestinian Territory": "Palistine"
  };

  function escapeHTML(s) {
    return String(s).replace(/[&<>"'\/]/g, function (c) {
      return entityMap[c];
    });
  }

  function api(data, success, failure) {
    data.action = data.action || 'query';
    data.format = data.format || 'json';
    return $.ajax({
      url: mw.config.get('wgServer') + '/api.php',
      type: 'POST',
      data: data,
      success: success,
      error: failure
    });
  }

  function formElement(x, ix) {
    let r = `<td class="mw-label"><label for="WErb${ix}">${x.label}</label></td>`;
    const ni = `name="WErb${ix}" id="WErb${ix}"`;
    const note = `<div style="font-size: smaller;">${x.note || '&nbsp;'}</div></td>`;

    switch (x.type) {
      case "select":
        r += '<td class="mw-input"><select ' + ni + '>';
        x.options.forEach(function (o) {
          let v, t, text, selected, disabled;
          if (typeof o === 'string') {
            [v, t, text, selected, disabled] = [o, o, o, false, false];
          } else {
            [v, t, text, selected, disabled] = [o.value, o.title, o.text, o.selected, o.disabled];
          }
          r += `<option value="${v}" title="${t}"`;
          if (disabled) {
            r += ' disabled="disabled"';
          }
          if (selected) {
            r += ' selected';
          }
          r += `>${text}</option>`;
        });
        r += '</select> ' + note;
        break;
      case "country":
      case "flagc":
      case "flagcl":
        r += '<td class="mw-input"><select ' + ni + '>';
        countries.forEach(function (o) {
          r += `<option value="${o}" title="${o}">${o}</option>`;
        });
        r += '</select> ' + note;
        break;
      case "radio":
        r += '<td class="mw-input">';
        x.options.forEach(function (o, iy) {
          const checked = (iy === 0) ? 'checked' : '';
          r += `<input type="radio" ${ni} value="${o}" ${checked}>${o}&nbsp;&nbsp;&nbsp;`;
        });
        r += note;
        break;
      case "textarea":
        r += `<td class="mw-input"><textarea ${ni} rows=4 cols=40></textarea><div style="font-size:smaller;">${x.note || '&nbsp;'}</div></td>`;
        break;
      default:
        r += `<td class="mw-input"><input ${ni} type="text" size="40"`;
        if (x.disabled) {
          r += ' disabled="disabled"';
        }
        r += ' />' + note;
    }
    return r;
  }

  function userProfile(r) {
    const profile = [
      '{{Infobox_personal'
    ];
    infobox.forEach(function (p) {
      if (p === 'Email') {
        //profile.push("|Email=#{r[p].replace('@', '-AT-')}")
        profile.push("|Email=");
      } else {
        profile.push(`|${p}=${r[p] || ''}`);
      }
    });
    profile.push('}}');
    profile.push('');
    profile.push(r.about);
    return profile.join("\n");
  }

  function submitForm() {
    let err = false;
    form.forEach(function (element, ix) {
      const $es = $(`#WErb${ix}`);
      let v = $.trim($es.val());
      if (element.req && v === "") {
        $es.next().text(element.err).css('color', 'FireBrick');
        err = true;
      } else {
        $es.next().html('&nbsp;');
        switch (element.type) {
          case 'userpage':
            v = `[[User:${mw.config.get('wgUserName')}|${v}]]`;
            break;
          case 'flagc':
            if (v !== "") {
              if (flags.hasOwnProperty(v)) {
                v = `{{FlagC|${flags[v]}|${v}}}`;
              } else {
                v = `{{FlagC|${v}}}`;
              }
            }
            break;
          case 'flagcl':
            if (v !== "") {
              if (flags.hasOwnProperty(v)) {
                v = `{{FlagCL|${flags[v]}|${v}}}`;
              } else {
                v = `{{FlagCL|${v}}}`;
              }
            }
            break;
        }
        rform[element.name] = v;
        autorow.push(v);
      }
    });
    if (err) {
      return false;
    }
    // hide submit, show spinner
    $('#weAddUserProfile').hide();
    $('#WErbSpinner').show();
    // request page and edit (csrf) token
    api({
      prop: 'revisions',
      meta: 'tokens',
      rvprop: 'content',
      titles: mw.config.get('wgPageName')
    }, function (d) {
      //console.log(d)
      const token = d && d.query && d.query.tokens && d.query.tokens.csrftoken;
      const pages = (d && d.query && d.query.pages) || {};
      for (const p in pages) {
        //console.log('token=', token)
        api({
          action: 'edit',
          title: mw.config.get('wgPageName'),
          summary: 'create user profile',
          text: userProfile(rform),
          token: token
        }, function () {
          //console.log('saved!')
          window.location = `${mw.config.get('wgServer')}/${mw.config.get('wgPageName')}?1`;
        }, function () {
          //console.log('unable to save')
          alert("Unable to save profile.  Please try later.");
          //window.location = "#{mw.config.get('wgServer')}/#{mw.config.get('wgPageName')}?1"
        });
        /*
        api({
          action: 'wenotes',
          notag: 'oeruesp',
          notext: `New ${rform.sport} (${rform.focus}) resource: ${rform.title} ${rform.url} ${comment}`
        }, function () {
          t = 1;
        }, function () {
          t = 2;
        });
        */
        break;
      }
    }, function () {
    });
    return false;
  }

  function getUserName() {
    rform.user = mw.config.get('wgUserName');
    api({
      meta: 'userinfo',
      uiprop: 'realname'
    }, function (d) {
      //console.log(d)
      if (d.query && d.query.userinfo) {
        const userinfo = d.query.userinfo;
        rform.user_name = userinfo.realname;
        form.forEach(function (x) {
          if (x.type === "name" || x.type === "userpage") {
            $(`#WErb${x.ix}`).val(userinfo.realname);
          }
        });
      }
    });
  }

  function showForm() {
    $('#weUserProfileDialog').dialog({
      height: 'auto',
      width: 'auto',
      position: {
        my: 'right top',
        at: 'right top',
        of: '#ca-edit'
      },
      title: formtitle,
      show: 'slow'
    });
    getUserName();
    const pad = function (n) {
      return ('0' + n).slice(-2);
    };
    const dt = new Date();
    const ds = `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())} ${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())}`;
    form.forEach(function (x) {
      const nd = `#WErb${x.ix}`;
      switch (x.type) {
        case "user":
          $(nd).val(mw.config.get('wgUserName'));
          break;
        case "date":
          $(nd).val(ds.slice(0, 11));
          break;
        case "timestamp":
          $(nd).val(ds);
          break;
      }
    });
    $('#fweUserProfile .mw-input').css('padding-bottom', '2ex');
    return false;
  }

  function weUserProfile() {
    formtitle = 'Create profile';
    $('body').append(`<div id="weUserProfileDialog" style="display:none;">
  <form id="fweUserProfile">
    <table></table>
  </form>
</div>`);
    form.forEach(function (element, ix) {
      $("#weUserProfileDialog > form > table").append('<tr>' +
        formElement(element, ix) + "</tr>\n");
      element.ix = ix;
    });
    $('#weUserProfileDialog > form > table').append(`<tr><td>&nbsp;</td>
  <td><span id="WErbSpinner" style="display: none"></span><button
        id="weAddUserProfile">Submit</button></td></tr>`);
    $('#WErbSpinner').append($.createSpinner({size: 'small', type: 'inline'}));
    showForm();
    $('#weAddUserProfile').click(submitForm);
    return false;
  }

  // defined immediately (not on document ready) so that the gadget's
  // $.getScript() callback can call it; dialog/spinner are loaded on demand
  window.weUserProfile = function () {
    mw.loader.using(['jquery.ui', 'jquery.spinner']).then(function () {
      weUserProfile();
    });
    return false;
  };
}());

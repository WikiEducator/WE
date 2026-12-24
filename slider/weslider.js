/*
 * WikiEducator slider: CSS scroll-snap, no library and no jQuery.
 * Loaded by Widget:Slider (with weslider.css).
 *
 * Enhances every
 *   .flexslider > (.flex-viewport >) ul.slides > li
 * on the page: previous/next buttons, arrow keys, and either dots or, when
 * a ul.tab-list has links ending in #<id of a slide>, those links as tabs.
 *
 * @license MIT
 */
( function () {
	'use strict';

	function each( list, fn ) {
		Array.prototype.forEach.call( list, fn );
	}

	function slideIdFromLink( a ) {
		var hash = a.hash || '';
		if ( hash.length < 2 ) {
			return null;
		}
		try {
			return decodeURIComponent( hash.slice( 1 ) );
		} catch ( e ) {
			return hash.slice( 1 );
		}
	}

	/**
	 * The ul.tab-list whose links point at this slider's slides, if any.
	 */
	function findTabs( slides ) {
		var found = null;
		each( document.querySelectorAll( 'ul.tab-list' ), function ( ul ) {
			if ( found || ul.weSliderTabs ) {
				return;
			}
			each( ul.querySelectorAll( 'a' ), function ( a ) {
				var id = slideIdFromLink( a );
				if ( !found && id && slides.some( function ( li ) {
					return li.id === id;
				} ) ) {
					found = ul;
				}
			} );
		} );
		return found;
	}

	function makeButton( text, label, className ) {
		var b = document.createElement( 'button' );
		b.type = 'button';
		b.className = className;
		b.textContent = text;
		b.setAttribute( 'aria-label', label );
		return b;
	}

	function enhance( root ) {
		var scroller = root.querySelector( 'ul.slides' ),
			slides, tabsList, tabLinks = [], dots = [], current = 0, ticking = false,
			controls, prev, next, dotBox;

		if ( !scroller || root.weSlider ) {
			return;
		}
		root.weSlider = true;
		slides = Array.prototype.filter.call( scroller.children, function ( el ) {
			return el.tagName === 'LI';
		} );
		if ( !slides.length ) {
			return;
		}

		root.classList.add( 'weslider', 'weslider-js' );
		// FlexSlider's leftover inline styles (width: 800%, transform, ...)
		scroller.removeAttribute( 'style' );
		scroller.tabIndex = 0;
		scroller.setAttribute( 'aria-label', 'Slides; use the arrow keys to move between them' );
		root.setAttribute( 'role', 'region' );
		root.setAttribute( 'aria-roledescription', 'carousel' );
		each( slides, function ( li, i ) {
			li.setAttribute( 'role', 'group' );
			li.setAttribute( 'aria-roledescription', 'slide' );
			li.setAttribute( 'aria-label', ( i + 1 ) + ' of ' + slides.length );
		} );

		function width() {
			return scroller.clientWidth || 1;
		}

		function show( i, instant ) {
			var n = slides.length;
			i = ( ( i % n ) + n ) % n;
			if ( instant ) {
				scroller.scrollLeft = i * width();
			} else {
				scroller.scrollTo( { left: i * width() } );
			}
			mark( i );
		}

		function mark( i ) {
			current = i;
			each( dots, function ( d, j ) {
				d.setAttribute( 'aria-current', j === i ? 'true' : 'false' );
			} );
			each( tabLinks, function ( t ) {
				t.a.setAttribute( 'aria-current', t.index === i ? 'true' : 'false' );
			} );
		}

		// tabs, if the page has a tab-list for this slider
		tabsList = findTabs( slides );
		if ( tabsList ) {
			tabsList.weSliderTabs = true;
			tabsList.classList.add( 'weslider-tabs' );
			each( tabsList.querySelectorAll( 'a' ), function ( a ) {
				var id = slideIdFromLink( a ),
					index = slides.findIndex( function ( li ) {
						return li.id === id;
					} );
				if ( index < 0 ) {
					return;
				}
				tabLinks.push( { a: a, index: index } );
				a.addEventListener( 'click', function ( e ) {
					e.preventDefault();
					show( index );
				} );
			} );
		}

		// previous / dots / next
		controls = document.createElement( 'div' );
		controls.className = 'weslider-controls';
		prev = makeButton( '\u2039 Previous', 'Previous slide', 'weslider-prev' );
		next = makeButton( 'Next \u203A', 'Next slide', 'weslider-next' );
		prev.addEventListener( 'click', function () {
			show( current - 1 );
		} );
		next.addEventListener( 'click', function () {
			show( current + 1 );
		} );
		controls.appendChild( prev );
		if ( !tabLinks.length ) {
			dotBox = document.createElement( 'div' );
			dotBox.className = 'weslider-dots';
			each( slides, function ( li, i ) {
				var d = makeButton( '', 'Slide ' + ( i + 1 ), 'weslider-dot' );
				d.addEventListener( 'click', function () {
					show( i );
				} );
				dots.push( d );
				dotBox.appendChild( d );
			} );
			controls.appendChild( dotBox );
		}
		controls.appendChild( next );
		root.appendChild( controls );

		// keep the dots/tabs in step with swiping and scrolling
		scroller.addEventListener( 'scroll', function () {
			if ( !ticking ) {
				ticking = true;
				window.requestAnimationFrame( function () {
					ticking = false;
					var i = Math.round( Math.abs( scroller.scrollLeft ) / width() );
					if ( i !== current && i < slides.length ) {
						mark( i );
					}
				} );
			}
		}, { passive: true } );

		scroller.addEventListener( 'keydown', function ( e ) {
			if ( e.key === 'ArrowRight' ) {
				e.preventDefault();
				show( current + 1 );
			} else if ( e.key === 'ArrowLeft' ) {
				e.preventDefault();
				show( current - 1 );
			}
		} );

		// a resize leaves the scroll position between slides
		window.addEventListener( 'resize', function () {
			scroller.scrollLeft = current * width();
		} );

		// start on the slide named in the URL (#id), if there is one
		var start = location.hash.length > 1 ? slides.findIndex( function ( li ) {
			return '#' + li.id === decodeURIComponent( location.hash );
		} ) : -1;
		show( start > 0 ? start : 0, true );
	}

	function init() {
		each( document.querySelectorAll( '.flexslider' ), enhance );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}
}() );

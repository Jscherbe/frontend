/**
 * @module pause-youtube-video
 * @since 0.0.1
 * @description Prepares embedded YouTube `<iframe>` players (`enablejsapi=1`) and pauses playback via `postMessage` when parent containers (such as dialogs or modals) close.
 */

// Version:         1.0.4
// Description:     Pauses youtube using js api (iframe post message)

import { Logger } from "../core/logger.js";

const logger = new Logger("YouTubeVideo");

const selectors = [
  '.youtube-embedded-video',
  'iframe[title*="YouTube video player"]',
  'iframe[src*="youtube.com/embed"]'
];
/**
 * Somewhat hacky way to pause the video
 * - https://www.digitalredpanther.com/blog/play-pause-stop-youtube-embed
 * - Actual JS API documentation (Didn't follow this for now) (https://developers.google.com/youtube/iframe_api_reference)
 * @param {Element|Node} context The DOM element to search for and pause videos within
 * @param {String} command The YouTube API command. Defaults to 'stopVideo' to preserve legacy behavior.
 */
export function pauseVideos(context = document, command = "pauseVideo") {
  const videos = getVideos(context);
  videos.forEach(video => {
    try {
      const arg = `{"event":"command","func":"${ command }","args":""}`;
      video.contentWindow.postMessage(arg, '*');
    } catch (error) {
      logger.error("Error pausing YouTube video", error);
    }
  });
}
/**
 * Prep videos to be paused
 * - Add query parameters for js API
 * - Removes all other query parameters from iframe.src
 */
export function prepVideos(context = document) {
  const videos = getVideos(context);
  videos.forEach(video => {
    if (video.src) {
      try {
        // Updated to use URL to preserve users pre-existing queries
        const url = new URL(video.src);
        const apiParam = "enablejsapi";
        // Check if the parameter is explicitly enabled, if so don't set src
        // which resets the video if this is called when the video has already 
        // started playing
        if (url.searchParams.get(apiParam) !== "1") {
          url.searchParams.set(apiParam, "1");
          // Extra, only show site/brand/etc related videos not user related videos
          url.searchParams.set("rel", "0");  
          video.src = url.toString(); 
        }
      } catch (e) {
        // Fallback in case video.src isn't a valid, parseable URL
        logger.warn("Issue prepping YouTube URL:", video.src);
      }
    }
  });
}

function getVideos(context) {
  return context.querySelectorAll(selectors.join(", "));
}
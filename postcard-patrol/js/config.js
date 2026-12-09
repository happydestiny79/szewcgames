/* Postcard Patrol — configuration. Every key this game stores starts with "ppat_" so it never collides
   with Florida Trailblazers or other games in the same Game Lab site. */
var GAME_TITLE = "Postcard Patrol";
var GAME_SUBTITLE = "The Great Mailbag Mystery";
var GAME_VERSION = "1.1-preview";
var SAVES_KEY = "ppat_saves_v1";      /* { studentName: progress } */
var LAST_KEY = "ppat_last_v1";        /* last student who played on this device */
var REPORT_KEY = "ppat_reports_v1";   /* per-student, per-item answer records for the Teacher view */
var CLASS_KEY = "ppat_class_v1";      /* teacher settings: Read to me default, classroom quiet, roster */
var PROFILES_KEY = "ppat_profiles_v1";/* per-student Read to me settings */
var SOUND_KEY = "ppat_sound_onoff_v1";/* "on"/"off" mirror used by sound.js */

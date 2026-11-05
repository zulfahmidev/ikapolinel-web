<?php

namespace App\Support;

use Mews\Purifier\Facades\Purifier;

/**
 * Server-side cleaning of rich text HTML (TipTap output) before it is stored.
 * Only formatting elements survive: no scripts, event handlers, iframes,
 * inline styles, or link schemes other than http/https/mailto.
 */
class RichText
{
    public static function sanitize(?string $html): string
    {
        if ($html === null || trim($html) === '') {
            return '';
        }

        $clean = trim((string) Purifier::clean($html, 'rich_text'));

        // The purifier drops attributes it does not know, so images get
        // lazy loading after cleaning.
        return str_replace('<img ', '<img loading="lazy" decoding="async" ', $clean);
    }

    /**
     * True when the HTML has no visible text and no image (e.g. "<p></p>").
     */
    public static function isEmpty(string $html): bool
    {
        return trim(html_entity_decode(strip_tags($html, '<img>'), ENT_QUOTES | ENT_HTML5), " \t\n\r\0\x0B\u{A0}") === '';
    }
}

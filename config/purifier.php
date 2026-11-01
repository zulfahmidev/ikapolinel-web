<?php

/**
 * HTML Purifier profiles (mews/purifier). Rich text from the TipTap editor is
 * cleaned with the `rich_text` profile through App\Support\RichText before it
 * is stored (docs/DESIGN.md 8).
 *
 * @link http://htmlpurifier.org/live/configdoc/plain.html
 */

return [
    'encoding' => 'UTF-8',
    'finalize' => true,
    'ignoreNonStrings' => false,
    'cachePath' => storage_path('app/purifier'),
    'cacheFileMode' => 0755,
    'settings' => [
        'default' => [
            'HTML.Doctype' => 'HTML 4.01 Transitional',
            'HTML.Allowed' => '',
            'AutoFormat.RemoveEmpty' => true,
        ],
        'rich_text' => [
            'HTML.Doctype' => 'HTML 4.01 Transitional',
            'HTML.Allowed' => 'p,h2,h3,h4,strong,em,u,s,ul,ol,li,blockquote,a[href|target|rel],img[src|alt|width|height],br,hr',
            'Attr.AllowedFrameTargets' => ['_blank'],
            'Attr.AllowedRel' => ['noopener', 'noreferrer', 'nofollow'],
            'URI.AllowedSchemes' => ['http' => true, 'https' => true, 'mailto' => true],
            'AutoFormat.AutoParagraph' => false,
            // Drops blank <p></p> left by the editor; br, hr and img stay.
            'AutoFormat.RemoveEmpty' => true,
        ],
    ],
];

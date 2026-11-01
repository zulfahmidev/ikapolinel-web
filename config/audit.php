<?php

return [

    /*
    | Audit log rows older than this many days are removed by the daily
    | `model:prune` run (docs/DESIGN.md 4.9).
    */
    'retention_days' => (int) env('AUDIT_RETENTION_DAYS', 365),

];

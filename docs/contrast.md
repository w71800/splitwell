# 配色對比驗證 · v1.1

採 WCAG 2.2 相對亮度公式，以未捨入數值判定。一般文字門檻 4.5:1，必要圖形與邊界 3:1。僅驗證不透明純色，用法見 [brand.md](brand.md)。

## light

| 前景 | 背景 | 比值 | 門檻 |
|---|---|---:|---:|
| body | page | 10.757 | 4.5 |
| body | panel | 11.596 | 4.5 |
| muted | page | 6.242 | 4.5 |
| muted | panel | 6.729 | 4.5 |
| link | page | 6.242 | 4.5 |
| link | panel | 6.729 | 4.5 |
| attention | page | 5.243 | 4.5 |
| attention | panel | 5.651 | 4.5 |
| error | page | 5.969 | 4.5 |
| error | panel | 6.435 | 4.5 |
| success | page | 6.242 | 4.5 |
| success | panel | 6.729 | 4.5 |
| outline | page | 4.304 | 3 |
| outline | panel | 4.640 | 3 |
| focus | page | 6.242 | 3 |
| focus | panel | 6.729 | 3 |
| attention | attention-bg | 4.960 | 4.5 |
| error | error-bg | 5.587 | 4.5 |
| success | success-bg | 5.742 | 4.5 |
| disabled | disabled-bg | 9.896 | 4.5 |
| on-action | action | 4.640 | 4.5 |
| on-action | action-hover | 6.729 | 4.5 |
| on-action | action-pressed | 9.003 | 4.5 |
| on-destructive | destructive | 6.435 | 4.5 |
| on-destructive | destructive-hover | 8.853 | 4.5 |
| on-destructive | destructive-pressed | 11.223 | 4.5 |
| body | selected | 9.896 | 4.5 |

## dark

| 前景 | 背景 | 比值 | 門檻 |
|---|---|---:|---:|
| body | page | 15.102 | 4.5 |
| body | panel | 12.248 | 4.5 |
| muted | page | 10.835 | 4.5 |
| muted | panel | 8.788 | 4.5 |
| link | page | 10.835 | 4.5 |
| link | panel | 8.788 | 4.5 |
| attention | page | 11.616 | 4.5 |
| attention | panel | 9.421 | 4.5 |
| error | page | 9.614 | 4.5 |
| error | panel | 7.797 | 4.5 |
| success | page | 10.835 | 4.5 |
| success | panel | 8.788 | 4.5 |
| outline | page | 7.254 | 3 |
| outline | panel | 5.883 | 3 |
| focus | page | 10.835 | 3 |
| focus | panel | 8.788 | 3 |
| attention | attention-bg | 8.834 | 4.5 |
| error | error-bg | 7.803 | 4.5 |
| success | success-bg | 7.160 | 4.5 |
| disabled | disabled-bg | 6.837 | 4.5 |
| on-action | action | 10.835 | 4.5 |
| on-action | action-hover | 12.583 | 4.5 |
| on-action | action-pressed | 9.287 | 4.5 |
| on-destructive | destructive | 9.872 | 4.5 |
| on-destructive | destructive-hover | 12.135 | 4.5 |
| on-destructive | destructive-pressed | 7.662 | 4.5 |
| body | selected | 8.352 | 4.5 |

## 原始色票全部組合

下表供查詢，低對比組合不建議用於文字。

| A | B | 比值 | 適用範圍 |
|---|---|---:|---|
| primary | dark | 1.450 | 低於 3 |
| primary | secondary | 3.088 | 大字或必要圖形 |
| primary | soft | 3.959 | 大字或必要圖形 |
| primary | background | 4.304 | 大字或必要圖形 |
| primary | surface | 4.640 | 一般文字 |
| primary | text | 2.499 | 低於 3 |
| primary | text-secondary | 1.005 | 低於 3 |
| primary | border | 3.600 | 大字或必要圖形 |
| primary | accent | 1.218 | 低於 3 |
| primary | accent-light | 3.310 | 大字或必要圖形 |
| primary | accent-soft | 4.072 | 大字或必要圖形 |
| primary | danger | 1.387 | 低於 3 |
| primary | danger-dark | 1.908 | 低於 3 |
| primary | danger-light | 2.740 | 低於 3 |
| primary | danger-soft | 4.028 | 大字或必要圖形 |
| dark | secondary | 4.479 | 大字或必要圖形 |
| dark | soft | 5.742 | 一般文字 |
| dark | background | 6.242 | 一般文字 |
| dark | surface | 6.729 | 一般文字 |
| dark | text | 1.723 | 低於 3 |
| dark | text-secondary | 1.443 | 低於 3 |
| dark | border | 5.221 | 一般文字 |
| dark | accent | 1.191 | 低於 3 |
| dark | accent-light | 4.801 | 一般文字 |
| dark | accent-soft | 5.906 | 一般文字 |
| dark | danger | 1.046 | 低於 3 |
| dark | danger-dark | 1.316 | 低於 3 |
| dark | danger-light | 3.974 | 大字或必要圖形 |
| dark | danger-soft | 5.843 | 一般文字 |
| secondary | soft | 1.282 | 低於 3 |
| secondary | background | 1.394 | 低於 3 |
| secondary | surface | 1.502 | 低於 3 |
| secondary | text | 7.718 | 一般文字 |
| secondary | text-secondary | 3.103 | 大字或必要圖形 |
| secondary | border | 1.166 | 低於 3 |
| secondary | accent | 3.761 | 大字或必要圖形 |
| secondary | accent-light | 1.072 | 低於 3 |
| secondary | accent-soft | 1.319 | 低於 3 |
| secondary | danger | 4.283 | 大字或必要圖形 |
| secondary | danger-dark | 5.893 | 一般文字 |
| secondary | danger-light | 1.127 | 低於 3 |
| secondary | danger-soft | 1.305 | 低於 3 |
| soft | background | 1.087 | 低於 3 |
| soft | surface | 1.172 | 低於 3 |
| soft | text | 9.896 | 一般文字 |
| soft | text-secondary | 3.978 | 大字或必要圖形 |
| soft | border | 1.100 | 低於 3 |
| soft | accent | 4.823 | 一般文字 |
| soft | accent-light | 1.196 | 低於 3 |
| soft | accent-soft | 1.028 | 低於 3 |
| soft | danger | 5.491 | 一般文字 |
| soft | danger-dark | 7.555 | 一般文字 |
| soft | danger-light | 1.445 | 低於 3 |
| soft | danger-soft | 1.017 | 低於 3 |
| background | surface | 1.078 | 低於 3 |
| background | text | 10.757 | 一般文字 |
| background | text-secondary | 4.325 | 大字或必要圖形 |
| background | border | 1.196 | 低於 3 |
| background | accent | 5.243 | 一般文字 |
| background | accent-light | 1.300 | 低於 3 |
| background | accent-soft | 1.057 | 低於 3 |
| background | danger | 5.969 | 一般文字 |
| background | danger-dark | 8.213 | 一般文字 |
| background | danger-light | 1.571 | 低於 3 |
| background | danger-soft | 1.068 | 低於 3 |
| surface | text | 11.596 | 一般文字 |
| surface | text-secondary | 4.662 | 一般文字 |
| surface | border | 1.289 | 低於 3 |
| surface | accent | 5.651 | 一般文字 |
| surface | accent-light | 1.402 | 低於 3 |
| surface | accent-soft | 1.139 | 低於 3 |
| surface | danger | 6.435 | 一般文字 |
| surface | danger-dark | 8.853 | 一般文字 |
| surface | danger-light | 1.693 | 低於 3 |
| surface | danger-soft | 1.152 | 低於 3 |
| text | text-secondary | 2.487 | 低於 3 |
| text | border | 8.998 | 一般文字 |
| text | accent | 2.052 | 低於 3 |
| text | accent-light | 8.274 | 一般文字 |
| text | accent-soft | 10.177 | 一般文字 |
| text | danger | 1.802 | 低於 3 |
| text | danger-dark | 1.310 | 低於 3 |
| text | danger-light | 6.848 | 一般文字 |
| text | danger-soft | 10.068 | 一般文字 |
| text-secondary | border | 3.617 | 大字或必要圖形 |
| text-secondary | accent | 1.212 | 低於 3 |
| text-secondary | accent-light | 3.326 | 大字或必要圖形 |
| text-secondary | accent-soft | 4.092 | 大字或必要圖形 |
| text-secondary | danger | 1.380 | 低於 3 |
| text-secondary | danger-dark | 1.899 | 低於 3 |
| text-secondary | danger-light | 2.753 | 低於 3 |
| text-secondary | danger-soft | 4.048 | 大字或必要圖形 |
| border | accent | 4.385 | 大字或必要圖形 |
| border | accent-light | 1.088 | 低於 3 |
| border | accent-soft | 1.131 | 低於 3 |
| border | danger | 4.993 | 一般文字 |
| border | danger-dark | 6.870 | 一般文字 |
| border | danger-light | 1.314 | 低於 3 |
| border | danger-soft | 1.119 | 低於 3 |
| accent | accent-light | 4.032 | 大字或必要圖形 |
| accent | accent-soft | 4.960 | 一般文字 |
| accent | danger | 1.139 | 低於 3 |
| accent | danger-dark | 1.567 | 低於 3 |
| accent | danger-light | 3.337 | 大字或必要圖形 |
| accent | danger-soft | 4.907 | 一般文字 |
| accent-light | accent-soft | 1.230 | 低於 3 |
| accent-light | danger | 4.591 | 一般文字 |
| accent-light | danger-dark | 6.317 | 一般文字 |
| accent-light | danger-light | 1.208 | 低於 3 |
| accent-light | danger-soft | 1.217 | 低於 3 |
| accent-soft | danger | 5.648 | 一般文字 |
| accent-soft | danger-dark | 7.770 | 一般文字 |
| accent-soft | danger-light | 1.486 | 低於 3 |
| accent-soft | danger-soft | 1.011 | 低於 3 |
| danger | danger-dark | 1.376 | 低於 3 |
| danger | danger-light | 3.800 | 大字或必要圖形 |
| danger | danger-soft | 5.587 | 一般文字 |
| danger-dark | danger-light | 5.228 | 一般文字 |
| danger-dark | danger-soft | 7.687 | 一般文字 |
| danger-light | danger-soft | 1.470 | 低於 3 |

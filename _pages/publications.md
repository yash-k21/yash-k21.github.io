---
layout: page
permalink: /publications/
title: research
description:
nav: true
nav_order: 2
---

<div class="section-label">Working papers</div>

<div class="publications">

{% bibliography --query @*[keywords~=work_in_progress] %}

</div>

<div class="section-label">Course projects</div>

<div class="publications">

{% bibliography --query @*[keywords~=course_project] %}

</div>

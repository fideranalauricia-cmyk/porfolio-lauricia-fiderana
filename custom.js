/*
	Animations personnalisées
	1) Réseau de particules animé (canvas) dans la section d'accueil — symbolise la communication / les connexions
	2) Révélation progressive des sections au scroll (Intersection Observer)
*/

(function () {
	'use strict';

	/* ---------------------------------------------------------------------
	   1) Réseau de particules
	--------------------------------------------------------------------- */
	function initNetworkCanvas() {
		var canvas = document.getElementById('network-canvas');
		if (!canvas) return;

		var ctx = canvas.getContext('2d');
		var section = canvas.parentElement;
		var particles = [];
		var particleCount;
		var mouse = { x: null, y: null, radius: 130 };
		var width, height;
		var animationId;

		function resize() {
			width = canvas.width = section.offsetWidth;
			height = canvas.height = section.offsetHeight;
			particleCount = Math.min(70, Math.round((width * height) / 18000));
			createParticles();
		}

		function createParticles() {
			particles = [];
			for (var i = 0; i < particleCount; i++) {
				particles.push({
					x: Math.random() * width,
					y: Math.random() * height,
					vx: (Math.random() - 0.5) * 0.4,
					vy: (Math.random() - 0.5) * 0.4,
					r: Math.random() * 1.8 + 1
				});
			}
		}

		function step() {
			ctx.clearRect(0, 0, width, height);

			// déplacement + rebond sur les bords
			for (var i = 0; i < particles.length; i++) {
				var p = particles[i];
				p.x += p.vx;
				p.y += p.vy;

				if (p.x <= 0 || p.x >= width) p.vx *= -1;
				if (p.y <= 0 || p.y >= height) p.vy *= -1;

				// légère attraction / répulsion vers la souris
				if (mouse.x !== null) {
					var dx = p.x - mouse.x;
					var dy = p.y - mouse.y;
					var dist = Math.sqrt(dx * dx + dy * dy);
					if (dist < mouse.radius) {
						var force = (mouse.radius - dist) / mouse.radius;
						p.x += (dx / dist) * force * 1.2;
						p.y += (dy / dist) * force * 1.2;
					}
				}
			}

			// lignes de connexion
			for (var a = 0; a < particles.length; a++) {
				for (var b = a + 1; b < particles.length; b++) {
					var pa = particles[a];
					var pb = particles[b];
					var ddx = pa.x - pb.x;
					var ddy = pa.y - pb.y;
					var d = Math.sqrt(ddx * ddx + ddy * ddy);

					if (d < 140) {
						ctx.strokeStyle = 'rgba(255,255,255,' + (1 - d / 140) * 0.35 + ')';
						ctx.lineWidth = 1;
						ctx.beginPath();
						ctx.moveTo(pa.x, pa.y);
						ctx.lineTo(pb.x, pb.y);
						ctx.stroke();
					}
				}
			}

			// points
			for (var j = 0; j < particles.length; j++) {
				var pt = particles[j];
				ctx.beginPath();
				ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
				ctx.fillStyle = 'rgba(255,255,255,0.8)';
				ctx.fill();
			}

			animationId = requestAnimationFrame(step);
		}

		section.addEventListener('mousemove', function (e) {
			var rect = section.getBoundingClientRect();
			mouse.x = e.clientX - rect.left;
			mouse.y = e.clientY - rect.top;
		});

		section.addEventListener('mouseleave', function () {
			mouse.x = null;
			mouse.y = null;
		});

		window.addEventListener('resize', resize);

		resize();
		step();
	}

	/* ---------------------------------------------------------------------
	   2) Révélation des sections au scroll
	--------------------------------------------------------------------- */
	function initScrollReveal() {
		var sections = document.querySelectorAll('#wrapper > section:not(.intro)');
		if (!sections.length) return;

		if (!('IntersectionObserver' in window)) {
			// repli : tout afficher directement
			sections.forEach(function (s) { s.classList.add('reveal-visible'); });
			return;
		}

		var observer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					entry.target.classList.add('reveal-visible');
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

		sections.forEach(function (s) { observer.observe(s); });
	}

	document.addEventListener('DOMContentLoaded', function () {
		initNetworkCanvas();
		initScrollReveal();
	});
})();

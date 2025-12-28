// components/GameCanvas.jsx
import React, { forwardRef, useImperativeHandle, useEffect, useRef } from 'react';

const GameCanvas = forwardRef((props, ref) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);
  const quadtreeRef = useRef(null);

  // Quadtree implementation for efficient collision detection
  class Quadtree {
    constructor(boundary, capacity = 4) {
      this.boundary = boundary;
      this.capacity = capacity;
      this.particles = [];
      this.divided = false;
    }

    subdivide() {
      const { x, y, width, height } = this.boundary;
      const halfWidth = width / 2;
      const halfHeight = height / 2;

      this.northwest = new Quadtree({
        x, y, width: halfWidth, height: halfHeight
      }, this.capacity);
      this.northeast = new Quadtree({
        x: x + halfWidth, y, width: halfWidth, height: halfHeight
      }, this.capacity);
      this.southwest = new Quadtree({
        x, y: y + halfHeight, width: halfWidth, height: halfHeight
      }, this.capacity);
      this.southeast = new Quadtree({
        x: x + halfWidth, y: y + halfHeight, width: halfWidth, height: halfHeight
      }, this.capacity);

      this.divided = true;
    }

    insert(particle) {
      if (!this.contains(particle)) return false;

      if (this.particles.length < this.capacity) {
        this.particles.push(particle);
        return true;
      }

      if (!this.divided) this.subdivide();

      return this.northwest.insert(particle) ||
             this.northeast.insert(particle) ||
             this.southwest.insert(particle) ||
             this.southeast.insert(particle);
    }

    contains(particle) {
      const { x, y, width, height } = this.boundary;
      return particle.x >= x && particle.x <= x + width &&
             particle.y >= y && particle.y <= y + height;
    }

    query(range, found = []) {
      if (!this.intersects(range)) return found;

      for (let particle of this.particles) {
        if (this.pointInRange(particle, range)) {
          found.push(particle);
        }
      }

      if (this.divided) {
        this.northwest.query(range, found);
        this.northeast.query(range, found);
        this.southwest.query(range, found);
        this.southeast.query(range, found);
      }

      return found;
    }

    intersects(range) {
      const { x: rx, y: ry, width: rw, height: rh } = range;
      const { x, y, width, height } = this.boundary;
      
      return !(rx > x + width || rx + rw < x || ry > y + height || ry + rh < y);
    }

    pointInRange(point, range) {
      const { x: rx, y: ry, width: rw, height: rh } = range;
      return point.x >= rx && point.x <= rx + rw &&
             point.y >= ry && point.y <= ry + rh;
    }

    clear() {
      this.particles = [];
      if (this.divided) {
        this.northwest.clear();
        this.northeast.clear();
        this.southwest.clear();
        this.southeast.clear();
        this.divided = false;
      }
    }
  }

  class Particle {
    constructor(x, y, size, color) {
      this.x = x;
      this.y = y;
      this.vx = (Math.random() - 0.5) * 4;
      this.vy = (Math.random() - 0.5) * 4;
      this.size = size;
      this.color = color;
      this.connections = [];
      this.trail = [];
      this.maxTrailLength = 10;
    }

    update(width, height, gravity, friction, repulsionForce, particles, algorithm) {
      // Apply gravity
      this.vy += gravity;

      // Apply velocity with friction
      this.vx *= friction;
      this.vy *= friction;

      // Update position
      this.x += this.vx;
      this.y += this.vy;

      // Boundary collision with energy loss
      if (this.x <= this.size) {
        this.x = this.size;
        this.vx = -this.vx * 0.8;
      }
      if (this.x >= width - this.size) {
        this.x = width - this.size;
        this.vx = -this.vx * 0.8;
      }
      if (this.y <= this.size) {
        this.y = this.size;
        this.vy = -this.vy * 0.8;
      }
      if (this.y >= height - this.size) {
        this.y = height - this.size;
        this.vy = -this.vy * 0.8;
      }

      // Add to trail
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > this.maxTrailLength) {
        this.trail.shift();
      }
    }

    draw(ctx, showTrail) {
      // Draw trail
      if (showTrail && this.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(this.trail[0].x, this.trail[0].y);
        for (let i = 1; i < this.trail.length; i++) {
          ctx.lineTo(this.trail[i].x, this.trail[i].y);
        }
        ctx.strokeStyle = this.color + '40';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw particle
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();

      // Draw glow effect
      const gradient = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.size * 2
      );
      gradient.addColorStop(0, this.color + 'ff');
      gradient.addColorStop(1, this.color + '00');
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    drawConnection(ctx, otherParticle, color) {
      const dx = otherParticle.x - this.x;
      const dy = otherParticle.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < props.connectionDistance) {
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(otherParticle.x, otherParticle.y);
        ctx.strokeStyle = color + Math.floor(255 * (1 - distance / props.connectionDistance)).toString(16).padStart(2, '0');
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  const initParticles = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width;
    const height = canvas.height;
    particlesRef.current = [];

    for (let i = 0; i < props.particleCount; i++) {
      const size = props.particleSize + Math.random() * 2;
      particlesRef.current.push(
        new Particle(
          Math.random() * (width - size * 2) + size,
          Math.random() * (height - size * 2) + size,
          size,
          props.particleColor
        )
      );
    }
  };

  const updateQuadtree = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    quadtreeRef.current.clear();
    quadtreeRef.current.boundary = {
      x: 0, y: 0, width: canvas.width, height: canvas.height
    };

    particlesRef.current.forEach(particle => {
      quadtreeRef.current.insert(particle);
    });
  };

  const findConnections = () => {
    particlesRef.current.forEach(particle => {
      particle.connections = [];

      if (props.algorithm === 'quadtree' && quadtreeRef.current) {
        const range = {
          x: particle.x - props.connectionDistance,
          y: particle.y - props.connectionDistance,
          width: props.connectionDistance * 2,
          height: props.connectionDistance * 2
        };
        
        const nearby = quadtreeRef.current.query(range);
        nearby.forEach(otherParticle => {
          if (particle !== otherParticle && 
              particle.connections.length < props.maxConnections &&
              otherParticle.connections.length < props.maxConnections) {
            particle.connections.push(otherParticle);
          }
        });
      } else {
        // Naive approach
        let connectionCount = 0;
        for (let otherParticle of particlesRef.current) {
          if (particle === otherParticle) continue;
          
          const dx = otherParticle.x - particle.x;
          const dy = otherParticle.y - particle.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < props.connectionDistance && 
              connectionCount < props.maxConnections &&
              otherParticle.connections.length < props.maxConnections) {
            particle.connections.push(otherParticle);
            connectionCount++;
          }
          
          if (connectionCount >= props.maxConnections) break;
        }
      }
    });
  };

  const handleRepulsion = () => {
    const repulsionRadius = 50;
    
    for (let i = 0; i < particlesRef.current.length; i++) {
      for (let j = i + 1; j < particlesRef.current.length; j++) {
        const p1 = particlesRef.current[i];
        const p2 = particlesRef.current[j];
        
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < repulsionRadius && distance > 0) {
          const force = props.repulsionForce * (1 - distance / repulsionRadius);
          const fx = (dx / distance) * force;
          const fy = (dy / distance) * force;
          
          p1.vx -= fx;
          p1.vy -= fy;
          p2.vx += fx;
          p2.vy += fy;
        }
      }
    }
  };

  const animate = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!canvas || !ctx) return;

    // Clear canvas with trail effect
    if (props.trailEffect) {
      ctx.fillStyle = props.backgroundColor + '10';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = props.backgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (props.isRunning) {
      // Update quadtree
      if (props.algorithm === 'quadtree') {
        updateQuadtree();
      }

      // Handle particle repulsion
      handleRepulsion();

      // Update particles
      particlesRef.current.forEach(particle => {
        particle.update(
          canvas.width,
          canvas.height,
          props.gravity,
          props.friction,
          props.repulsionForce,
          particlesRef.current,
          props.algorithm
        );
      });

      // Find connections
      findConnections();
    }

    // Draw connections
    particlesRef.current.forEach(particle => {
      particle.connections.forEach(connectedParticle => {
        particle.drawConnection(ctx, connectedParticle, props.connectionColor);
      });
    });

    // Draw particles
    particlesRef.current.forEach(particle => {
      particle.draw(ctx, props.trailEffect);
    });

    animationRef.current = requestAnimationFrame(animate);
  };

  const handleResize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    if (quadtreeRef.current) {
      quadtreeRef.current.boundary = {
        x: 0, y: 0, width: canvas.width, height: canvas.height
      };
    }
  };

  const handleMouseMove = (e) => {
    if (!props.isRunning) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const repulsionRadius = 100;
    particlesRef.current.forEach(particle => {
      const dx = particle.x - x;
      const dy = particle.y - y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < repulsionRadius && distance > 0) {
        const force = 5 * (1 - distance / repulsionRadius);
        particle.vx += (dx / distance) * force;
        particle.vy += (dy / distance) * force;
      }
    });
  };

  const handleClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Add explosion effect
    for (let i = 0; i < 5; i++) {
      const size = props.particleSize + Math.random() * 3;
      const angle = Math.random() * Math.PI * 2;
      const speed = 5 + Math.random() * 5;
      
      particlesRef.current.push(
        new Particle(
          x,
          y,
          size,
          props.particleColor
        )
      );
      
      const particle = particlesRef.current[particlesRef.current.length - 1];
      particle.vx = Math.cos(angle) * speed;
      particle.vy = Math.sin(angle) * speed;
    }

    props.setParticleCount(prev => prev + 5);
  };

  useImperativeHandle(ref, () => ({
    reset: () => {
      initParticles();
    },
    addParticles: (count) => {
      const canvas = canvasRef.current;
      for (let i = 0; i < count; i++) {
        const size = props.particleSize + Math.random() * 2;
        particlesRef.current.push(
          new Particle(
            Math.random() * (canvas.width - size * 2) + size,
            Math.random() * (canvas.height - size * 2) + size,
            size,
            props.particleColor
          )
        );
      }
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Initialize quadtree
    quadtreeRef.current = new Quadtree({
      x: 0, y: 0, width: canvas.width, height: canvas.height
    }, 4);

    initParticles();
    handleResize();

    window.addEventListener('resize', handleResize);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', handleClick);

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleClick);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    initParticles();
  }, [
    props.particleCount,
    props.particleSize,
    props.particleColor
  ]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        className="w-full h-[70vh] rounded-xl"
      />
      <div className="absolute bottom-4 left-4 bg-gray-900/80 backdrop-blur-sm text-sm px-3 py-2 rounded-lg">
        <span className="text-cyan-400">Algorithm:</span> {props.algorithm}
        <span className="mx-2">•</span>
        <span className="text-green-400">Particles:</span> {particlesRef.current.length}
        <span className="mx-2">•</span>
        <span className="text-yellow-400">Click</span> to add particles
      </div>
    </div>
  );
});

GameCanvas.displayName = 'GameCanvas';

export default GameCanvas;
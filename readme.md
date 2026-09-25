# 🚀 ShopingKaro DevOps Project

> CI/CD, configuration management, monitoring, and host hardening for a Node.js e-commerce app across Dev, Integration, and Production environments.

[![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker)](https://github.com/Ahmed-BenRejeb/devops_project)
[![Nginx](https://img.shields.io/badge/Nginx-Reverse%20Proxy-009639?logo=nginx)](https://github.com/Ahmed-BenRejeb/devops_project)
[![Monitoring](https://img.shields.io/badge/Monitoring-Prometheus%2BGrafana-E6522C?logo=prometheus)](https://github.com/Ahmed-BenRejeb/devops_project)
[![Ansible](https://img.shields.io/badge/Automation-Ansible-EE0000?logo=ansible)](https://github.com/Ahmed-BenRejeb/devops_project)

## 🎯 Project Overview

A Node.js / Express / MongoDB shop is built into a Docker image by GitLab CI and deployed by Ansible to three environments, each running as a container behind a shared Nginx reverse proxy, with Prometheus, Grafana, and Loki for metrics and logs.

### 🏗️ Architecture

```
 git push (dev / integ / prod branch)
            │
            ▼
   GitLab CI ── build image ──▶ GitLab Container Registry
            │
            └── Ansible deploy ──▶ server
                                     ├── shopingkaro-dev    (systemd container)
                                     ├── shopingkaro-integ  (container)
                                     ├── shopingkaro-prod   (systemd container, manual approval)
                                     ├── Nginx reverse proxy (TLS, security headers, rate limiting)
                                     └── Prometheus · Grafana · Loki · Promtail · nginx-exporter
```

## ✨ What's Implemented

### 🚀 CI/CD (`.gitlab-ci.yml`)
- One **build** and one **deploy** job per environment, triggered by the `dev`, `integ`, and `prod` branches
- Images tagged with the commit SHA and pushed to the GitLab Container Registry
- **Manual approval** required for the production deploy

### 🤖 Ansible (`deployment/`)
- Separate playbook and inventory per environment
- Pulls the new image, replaces the running container, and creates per-environment Docker networks
- Dev and Prod containers run as **systemd services** generated from a Jinja2 template (`templates/docker-container.service.j2`)

### 🐳 Docker (`dockerfile`)
- Runs as a **non-root user** (`nodeuser`, UID 1001)
- Container `HEALTHCHECK`

### 🌐 Nginx (`nginx/`)
- One upstream per environment, HTTP → HTTPS redirect, Let's Encrypt certificates
- Security headers: HSTS, Content-Security-Policy, Referrer-Policy, Permissions-Policy, X-Frame-Options, X-Content-Type-Options, X-XSS-Protection
- **Rate limiting**: 10 req/s general, 5 req/s for the API
- `/health` endpoint and `stub_status` for the Prometheus nginx exporter

### 📊 Monitoring (`monitoring/`)
- **Prometheus** scrapes the three app environments and Nginx
- **4 custom app metrics** from `middleware/prometheus.js`: `http_requests_total`, `http_request_duration_seconds`, `active_users_total`, `products_total`
- **Grafana** with provisioned Prometheus and Loki data sources and a dashboard
- **Loki + Promtail** for centralized logs

### 🔒 Host Hardening
- UFW firewall and Fail2Ban on the server
- Lynis hardening index: **85**

## 🛠️ Technology Stack

| Category | Technologies |
|----------|-------------|
| **Application** | Node.js, Express.js, MongoDB |
| **Containerization** | Docker, Docker Compose |
| **Web Server** | Nginx (containerized reverse proxy) |
| **CI/CD** | GitLab CI/CD, Ansible |
| **Monitoring** | Prometheus, Grafana, Loki, Promtail, nginx-prometheus-exporter |
| **Security** | Let's Encrypt, UFW, Fail2Ban, Lynis |
| **Infrastructure** | Ubuntu Server, systemd |

## 📁 Project Structure

```
├── index.js, routes/, controllers/, models/, views/   # Node.js app
├── middleware/prometheus.js                          # Custom Prometheus metrics
├── dockerfile                                        # App image (non-root, healthcheck)
├── .gitlab-ci.yml                                    # Build + deploy per environment
├── deployment/
│   ├── deployment_{dev,integ,prod}.yml               # Ansible playbooks
│   ├── inventory_{dev,integ,prod}                    # Hosts per environment
│   ├── tasks/systemd_container.yml                   # Reusable systemd task
│   └── templates/docker-container.service.j2         # systemd unit template
├── nginx/
│   ├── docker-compose.yml                            # Nginx + nginx exporter
│   └── conf.d/{default,status}.conf                  # Routing, TLS, headers, rate limits
└── monitoring/
    ├── docker-compose.yml                            # Prometheus, Grafana, Loki, Promtail
    ├── prometheus/prometheus.yml
    ├── loki/loki.yml
    ├── promtail/promtail.yml
    └── grafana/provisioning/                         # Data sources + dashboard
```

## 🚀 Quick Start

**Prerequisites:** Docker & Docker Compose, Ansible, an Ubuntu server, a GitLab project.

1. In GitLab CI/CD variables, set `MONGO_DB_URI` and `SERVER_TEST_PASSWORD` (SSH password used by Ansible).
2. Put your TLS certificates in `nginx/ssl/` (`fullchain.pem`, `privkey.pem`).
3. Start the proxy and monitoring stack on the server:
   ```bash
   docker compose -f nginx/docker-compose.yml up -d
   docker compose -f monitoring/docker-compose.yml up -d
   ```
4. Push to `dev`, `integ`, or `prod` to build and deploy that environment (production waits for manual approval in GitLab).

## 🔮 Future Enhancements
- Automated tests and image scanning stages in CI
- Rolling or blue-green deploys (the current playbook replaces the container in place)
- Alerting rules in Prometheus
- Automatic certificate renewal
- Terraform for server provisioning

## 📞 Connect With Me
- LinkedIn: Ahmed Ben Rejeb
- GitHub: Ahmed-BenRejeb
- Email: benrejebahmed00@gmail.com

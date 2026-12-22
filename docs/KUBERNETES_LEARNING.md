# Kubernetes learning lab: ToolCompass

This folder turns ToolCompass into a small, local Kubernetes learning project. The goal is to learn Kubernetes concepts by deploying and operating an application you already understand.

> **Scope:** This is a local learning lab, not a production deployment. It uses one replica in a local single-node cluster. It does not add a cloud account, paid service, database, ingress controller, autoscaler, or CI/CD deployment pipeline.

## What the repository adds

- `Dockerfile`: packages the existing Next.js app into a production-mode container image. Kubernetes needs a container image to run; this is the minimum container packaging step, not a separate Docker course.
- `.dockerignore`: keeps local dependencies, build output, Git history and local environment files out of the image build context.
- `k8s/namespace.yaml`: creates an isolated namespace for this lab.
- `k8s/deployment.yaml`: asks Kubernetes to keep one ToolCompass Pod running, with resource bounds and health probes.
- `k8s/service.yaml`: gives the Pod a stable in-cluster network endpoint.
- `k8s/kustomization.yaml`: lets us apply the manifests together with one command.

## Architecture

```text
Your browser
    |
    | http://localhost:3000
    | kubectl port-forward
    v
Kubernetes Service: toolcompass
    |
    v
Deployment: toolcompass (1 replica)
    |
    v
Pod: ToolCompass container
    |
    v
Next.js standalone server (port 3000)
```

A Deployment manages the Pod. A Service selects the Pod using its label and gives it a stable name and port. Port-forwarding temporarily connects your Windows machine to that Service.

## Prerequisites

On Windows, install and start:

1. [Docker Desktop](https://www.docker.com/products/docker-desktop/) with the WSL 2 backend enabled.
2. [Minikube](https://minikube.sigs.k8s.io/docs/start/) for a local Kubernetes cluster.
3. [kubectl](https://kubernetes.io/docs/tasks/tools/install-kubectl-windows/) (the Kubernetes command-line client).

You do not need a cloud account. Start Docker Desktop before starting Minikube.

## First deployment (PowerShell)

Run these commands from the repository root, one at a time. We will explain each command before you run it in the guided learning session.

### 1. Check the tools

```powershell
docker --version
minikube version
kubectl version --client
```

### 2. Start a local Kubernetes cluster

```powershell
minikube start --driver=docker
minikube status
```

### 3. Build the ToolCompass image

```powershell
docker build -t toolcompass:local .
```

The Dockerfile uses Next.js standalone output. The resulting image contains the production server and static assets it needs, not the source repository or a development server.

### 4. Make the image available inside Minikube

```powershell
minikube image load toolcompass:local
```

A local image on Windows is not automatically available inside every Kubernetes node. This command loads the image into Minikube so the Pod can use it without pulling from a public registry.

### 5. Apply the Kubernetes manifests

```powershell
kubectl apply -k k8s/
```

### 6. Inspect what Kubernetes created

```powershell
kubectl get namespace
kubectl get deployments,pods,services -n toolcompass-learning
kubectl describe deployment toolcompass -n toolcompass-learning
kubectl rollout status deployment/toolcompass -n toolcompass-learning
```

Wait until the Pod shows `1/1` Ready.

### 7. Open ToolCompass locally

Keep this command running in one PowerShell window:

```powershell
kubectl port-forward service/toolcompass 3000:3000 -n toolcompass-learning
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Stop port-forwarding with Ctrl+C.

## Useful inspection and troubleshooting commands

```powershell
# See Pods, Deployments and Services in the lab namespace
kubectl get all -n toolcompass-learning

# Read application logs
kubectl logs deployment/toolcompass -n toolcompass-learning

# Follow logs as they arrive
kubectl logs -f deployment/toolcompass -n toolcompass-learning

# Inspect why a Pod is not starting or becoming ready
kubectl describe pods -n toolcompass-learning

# Check recent cluster events
kubectl get events -n toolcompass-learning --sort-by=.metadata.creationTimestamp

# Restart the Deployment after changing its image
kubectl rollout restart deployment/toolcompass -n toolcompass-learning

# Remove only the ToolCompass learning resources
kubectl delete -k k8s/
```

After deleting the resources, the Minikube cluster itself remains available. To stop it:

```powershell
minikube stop
```

## How to rebuild after a code change

The local image tag is `toolcompass:local`. After changing application code:

1. Build the image again: `docker build -t toolcompass:local .`
2. Load it into Minikube again: `minikube image load toolcompass:local`
3. Restart the Deployment: `kubectl rollout restart deployment/toolcompass -n toolcompass-learning`
4. Wait for the rollout: `kubectl rollout status deployment/toolcompass -n toolcompass-learning`

For a real release, use a unique image tag (ideally a Git commit SHA) and a registry. We are intentionally not adding that complexity to the first lab.

## Learning checklist

- [ ] Explain the difference between a container image and a running container.
- [ ] Explain why Kubernetes needs a container image.
- [ ] Identify a cluster, node, Pod, Deployment and Service.
- [ ] Explain why a Pod can be replaced and why its IP should not be treated as permanent.
- [ ] Explain how a Service selects Pods using labels.
- [ ] Read Pod status, events and container logs.
- [ ] Explain readiness vs liveness probes.
- [ ] Explain resource requests vs limits.
- [ ] Scale the Deployment and observe the replica count.
- [ ] Update an image and observe a rolling rollout.
- [ ] Remove the lab resources cleanly.

## Important application notes

- ToolCompass currently has no application database or server-side user secrets, so this lab does not invent a database or Kubernetes Secret.
- Optional browser AI still runs in the visitor's browser and downloads model assets from its configured external sources. Kubernetes hosts the Next.js app; it does not host or run that browser model.
- The Service is ClusterIP-only. It is not exposed to the public internet.
- The Deployment starts with one replica to keep the first lab understandable and light on local machine resources.
- Resource values are starting points for this learning environment, not measured production capacity guarantees.

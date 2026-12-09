# Todo app

Web server for the DevOps with Kubernetes course. The port is set with the `PORT` environment variable (default 3000).

## Endpoints

- `/` returns an HTML page with the title "Todo App", a random picture, an input field (maximum 140 characters), a Send button (it does not send anything yet) and a list of hardcoded todos.
- `/image` returns the picture. It is downloaded from https://picsum.photos/1200 and saved as `image.jpg` in the folder set by `FILES_DIR` (default `/usr/src/app/files`). The same picture is served for 10 minutes. After that the old picture is served one more time while a new one is downloaded in the background.

## Persistent volume

The folder `/usr/src/app/files` is mounted from the PersistentVolumeClaim `shared-claim`, so the picture survives when the pod is deleted or restarted.

## Run locally

    docker build -t pjairon/todo-app:1.13 .
    docker run --rm --init -e PORT=4000 -p 4000:4000 pjairon/todo-app:1.13

## Deploy to Kubernetes

The PVC `shared-claim` must already exist in the cluster.

    docker push pjairon/todo-app:1.13
    kubectl apply -f manifests/deployment.yaml -f manifests/service.yaml -f manifests/ingress.yaml
    kubectl logs deploy/todo-app

The app is then available at http://localhost:8081/ (Ingress on the k3d load balancer).

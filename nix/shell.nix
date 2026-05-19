{ pkgs }:

pkgs.mkShell {
  packages = with pkgs; [
    nodejs_22
    pnpm

    postgresql_16
    sqlite
    sqlx-cli

    just
    git
    jq
  ];

  shellHook = ''
    export PGDATA="$PWD/.data/postgres"
    export PGHOST="$PWD/.data/postgres"
    export PGPORT="54329"
    export DATABASE_URL="postgresql://localhost:$PGPORT/app"

    mkdir -p "$PGHOST"

    echo "Dev shell loaded"
    echo "DATABASE_URL=$DATABASE_URL"
    echo "***********************************"
    echo "Commands:"
    echo " just db-init"
    echo " just db-start"
    echo " just db-stop"
    echo " just db-reset"
  '';
}
